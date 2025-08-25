export interface Ledger {
    month: number,
    year: number,
    total: number
}

export interface Entry {
    id: number;
    date: Date,
    description: string,
    category: string,
    amount: number
}

/**
 * Load the ledger.
 * 
 * @returns {Ledger[]}
 */
export function loadLedger(): Ledger[] {
    return JSON.parse(localStorage.getItem('ledger') ?? '[]');
}

/**
 * Load monthly ledger.
 * 
 * @param month 
 * @param year 
 * @param type 
 * @returns {Entry[]}
 */
export function loadMonthlyLedger(month: number, year: number, type: string): Entry[] {
    return JSON.parse(localStorage.getItem(`${month}${year}${type}`) ?? '[]', (key, value) => {
        if (key === "date") {
            return new Date(value);
        }
        return value;
    });
}

/**
 * Save the ledger.
 * 
 * @param ledger 
 */
export function saveLedger(ledger: Ledger[]): void {
    localStorage.setItem('ledger', JSON.stringify(ledger));
}

/**
 * Save monthly ledger.
 * 
 * @param ledger 
 * @param month 
 * @param year 
 * @param type 
 */
export function saveMonthlyLedger(ledger: Entry[], month: number, year: number, type: string): void {
    localStorage.setItem(`${month}${year}${type}`, JSON.stringify(ledger));
}

/**
 * Load all data.
 * 
 * @returns {Entry[][]}
 */
export function loadAllData(): Entry[][] {
    const ledger = loadLedger();
    const data: Entry[][] = [];

    ledger.forEach((entry) => {
        const income = loadMonthlyLedger(entry.month, entry.year, 'income');
        const necessities = loadMonthlyLedger(entry.month, entry.year, 'necessities');
        const future = loadMonthlyLedger(entry.month, entry.year, 'future');
        const other = loadMonthlyLedger(entry.month, entry.year, 'other');

        data.push(income, necessities, future, other);
    });

    return data;
}

/**
 * Remove all data.
 */
export function removeAllData(): void {
    const ledger = loadLedger();
    ledger.forEach((entry) => {
        localStorage.removeItem(`${entry.month}${entry.year}income`);
        localStorage.removeItem(`${entry.month}${entry.year}necessities`);
        localStorage.removeItem(`${entry.month}${entry.year}future`);
        localStorage.removeItem(`${entry.month}${entry.year}other`);
    });
    localStorage.removeItem('ledger');
}