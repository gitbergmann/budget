import type { Category } from '@/App.vue';
import { activeMonth, activeYear, currentMonth, currentYear } from '@/util/dateStore';
import { loadLedger, loadMonthlyLedger, saveLedger, saveMonthlyLedger, type Entry, type Ledger } from '@/util/io';
import { computed, reactive, watch } from 'vue';
import type { ImportedLedger } from './useCsv';
import { addFloats } from '@/util/add';

const ledger = reactive(loadLedger());
const monthlyLedgers: { income: Entry[], necessities: Entry[], future: Entry[], other: Entry[] } = reactive({
    income: [],
    necessities: [],
    future: [],
    other: [],
});

/**
 * Load monthly ledgers.
 */
function loadMonthlyLedgers(): void {
    monthlyLedgers.income = loadMonthlyLedger(activeMonth.value, activeYear.value, 'income');
    monthlyLedgers.necessities = loadMonthlyLedger(activeMonth.value, activeYear.value, 'necessities');
    monthlyLedgers.future = loadMonthlyLedger(activeMonth.value, activeYear.value, 'future');
    monthlyLedgers.other = loadMonthlyLedger(activeMonth.value, activeYear.value, 'other');
}

watch([activeMonth, activeYear], () => {
    loadMonthlyLedgers();
}, { immediate: true });

export function useLedger() {

    const sums = computed(() => {
        let monthSum = 0;
        let yearSum = 0;
        let yearSumSoFar = 0;
        let totalSum = 0;
        let totalSumSoFar = 0;

        for (const entry of ledger) {
            totalSum = addFloats(totalSum, entry.total);

            // If we're not in the current month & year,
            // calculate the total up to that point.
            if ((activeYear.value === currentYear.value &&
                activeMonth.value === currentMonth.value) ||
                activeYear.value >= entry.year &&
                activeMonth.value >= entry.month) {
                totalSumSoFar = addFloats(totalSumSoFar, entry.total);
            }

            if (activeYear.value === entry.year) {
                yearSum = addFloats(yearSum, entry.total);

                // If we're not in the current month,
                // calculate the yearly total up to that point.
                if (activeMonth.value === currentMonth.value ||
                    activeMonth.value >= entry.month) {
                    yearSumSoFar = addFloats(yearSumSoFar, entry.total);
                }

                if (activeMonth.value === entry.month) {
                    monthSum = addFloats(monthSum, entry.total);
                }
            }
        }

        return {
            month: monthSum,
            year: yearSum,
            yearSoFar: yearSumSoFar,
            total: totalSum,
            totalSoFar: totalSumSoFar,
        };
    });

    /**
     * Create a new entry in the (monthly-)ledger.
     * 
     * @param category 
     * @param date 
     * @param description 
     * @param amount 
     */
    function createEntry(category: Category, date: Date, description: string, amount: number): void {
        // Update monthly ledger
        const monthlyLedger = loadMonthlyLedger(date.getMonth(), date.getFullYear(), category);
        monthlyLedger.push({ id: Math.random(), date, description, category, amount });

        if (activeMonth.value === date.getMonth() && activeYear.value === date.getFullYear()) {
            monthlyLedgers[category] = monthlyLedger;
        }

        saveMonthlyLedger(monthlyLedger, date.getMonth(), date.getFullYear(), category);

        // Update ledger
        const newLedger = updateLedger(ledger, date.getMonth(), date.getFullYear(), amount, category);
        Object.assign(ledger, newLedger);
        saveLedger(ledger);
    }

    /**
     * Update an entry and all affected ledgers.
     * 
     * @param id 
     * @param category 
     * @param prevCategory 
     * @param date 
     * @param prevDate 
     * @param description 
     * @param amount 
     */
    function updateEntry(id: number, category: Category, prevCategory: Category, date: Date, prevDate: Date, description: string, amount: number, prevAmount: number): void {
        const monthlyLedger = loadMonthlyLedger(date.getMonth(), date.getFullYear(), category);

        // Remove old value if date or category differs
        if (date.getMonth() !== prevDate.getMonth() ||
            date.getFullYear() !== prevDate.getFullYear() ||
            category !== prevCategory) {
            const monthlyLedger = loadMonthlyLedger(prevDate.getMonth(), prevDate.getFullYear(), prevCategory);
            const updatedLedger = monthlyLedger.filter(entry => entry.id !== id);
            saveMonthlyLedger(updatedLedger, prevDate.getMonth(), prevDate.getFullYear(), prevCategory);

            if (activeMonth.value === prevDate.getMonth() && activeYear.value === prevDate.getFullYear()) {
                monthlyLedgers[prevCategory] = updatedLedger;
            }
        }

        // Update monthly ledger
        const updatedLedger = monthlyLedger.filter(entry => entry.id !== id);
        updatedLedger.push({ id: Math.random(), date, description, category, amount });
        saveMonthlyLedger(updatedLedger, date.getMonth(), date.getFullYear(), category);

        if (activeMonth.value === date.getMonth() && activeYear.value === date.getFullYear()) {
            monthlyLedgers[category] = updatedLedger;
        }

        // Update ledger
        const newLedger = updateLedger(ledger, date.getMonth(), date.getFullYear(), amount, category);
        Object.assign(ledger, newLedger);

        const ledgerMonthIndex = ledger.findIndex((entry) => entry.month === prevDate.getMonth() && entry.year === prevDate.getFullYear());
        if (0 <= ledgerMonthIndex) {
            /* Update total. */
            ledger[ledgerMonthIndex] = { ...ledger[ledgerMonthIndex], total: addFloats(ledger[ledgerMonthIndex].total, ('income' === prevCategory ? -prevAmount : prevAmount)) };
        }

        saveLedger(ledger);
    }

    /**
     * Delete an entry and update all affected ledgers.
     * 
     * @param id 
     * @param date 
     * @param category 
     * @param amount 
     */
    function deleteEntry(id: number, date: Date, category: Category, amount: number): void {
        // Remove from monthly ledger
        const monthlyLedger = loadMonthlyLedger(date.getMonth(), date.getFullYear(), category);
        const updatedLedger = monthlyLedger.filter(entry => entry.id !== id);
        saveMonthlyLedger(updatedLedger, date.getMonth(), date.getFullYear(), category);
        monthlyLedgers[category] = updatedLedger;

        // Remove from ledger
        const ledgerMonthIndex = ledger.findIndex((entry) => entry.month === date.getMonth() && entry.year === date.getFullYear());

        if (0 <= ledgerMonthIndex) {
            /* Update total. */
            ledger[ledgerMonthIndex] = { ...ledger[ledgerMonthIndex], total: addFloats(ledger[ledgerMonthIndex].total, ('income' === category ? -amount : amount)) };
        }

        saveLedger(ledger);
    }

    /**
     * Save given entries to the respective ledgers.
     * Will override any existing entries.
     * 
     * @param entries 
     */
    function importEntries(entries: Record<string, ImportedLedger>): void {
        let newLedger: Ledger[] = [];
        for (const [key, value] of Object.entries(entries)) {
            saveMonthlyLedger(value.entries, value.month, value.year, value.category);

            newLedger = updateLedger(newLedger, value.month, value.year, value.total, value.category);
        }
        saveLedger(newLedger);

        loadMonthlyLedgers();
        Object.assign(ledger, newLedger);
    }

    /**
     * Add a new ledger entry or update the total.
     * 
     * @param ledger 
     * @param month 
     * @param year 
     * @param total 
     * @param category 
     * @returns {Ledger[]}
     */
    function updateLedger(ledger: Ledger[], month: number, year: number, total: number, category: string): Ledger[] {
        const ledgerMonthIndex = ledger.findIndex((entry) => entry.month === month && entry.year === year);
        if (0 > ledgerMonthIndex) {
            /* Add new entry */
            ledger.push({ month, year, total: ('income' === category ? total : -total) });
        }
        else {
            /* Update total. */
            ledger[ledgerMonthIndex] = { ...ledger[ledgerMonthIndex], total: addFloats(ledger[ledgerMonthIndex].total, ('income' === category ? total : -total)) };
        }

        return ledger;
    }

    return {
        ledger,
        monthlyLedgers,
        sums,
        createEntry,
        updateEntry,
        deleteEntry,
        importEntries
    }
}