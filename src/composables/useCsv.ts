import type { Category } from "@/App.vue";
import { loadAllData, removeAllData, type Entry } from "@/util/io";

export interface ImportedLedger {
    month: number,
    year: number,
    category: Category,
    total: number,
    entries: Entry[]
}
export function useCsv() {
    /**
     * Writes all data to a .csv 
     * and then triggers a download.
     */
    function exportAsCsv(): void {
        const data = loadAllData();
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "Category,Date,Description,Amount\n";
        data.forEach((entries) => {
            entries.forEach((entry) => {
                csvContent += `${entry.category}, ${entry.date}, ${entry.description}, ${entry.amount}\n`;
            });
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "budget_export.csv");

        document.body.appendChild(link);
        link.click()
    }

    /**
     * Removes all data and then imports
     * data from the given fileLists first file.
     * 
     * @param fileList 
     * @param importEntries
     * @returns {Promise<boolean>}
     */
    async function importFromCsv(fileList: FileList | null | undefined, importEntries: Function): Promise<boolean> {
        if (fileList && fileList[0]) {
            const text = await readFileAsText(fileList[0]);
            const entries: Record<string, ImportedLedger> = {};
            if ("string" === typeof text) {
                removeAllData();
                const rows = text.split("\n");

                // Remove header
                rows.splice(0, 1);

                rows.forEach(row => {
                    const cols = row.split(",");

                    const entry: Entry = {
                        id: Math.random(),
                        category: cols[0].toLowerCase(),
                        date: new Date(cols[1]),
                        description: cols[2],
                        amount: Number(cols[3])
                    };

                    // This doesn't work with includes, because it would be a string[]
                    // but if I type it, it's an error because entry.category could be any string.
                    if ('income' !== entry.category &&
                        'necessities' !== entry.category &&
                        'future' !== entry.category &&
                        'other' !== entry.category) {
                        return;
                    }

                    const key = `${entry.date.getMonth()}${entry.date.getFullYear()}${entry.category}`;
                    if (entries[key]) {
                        entries[key].entries.push(entry);
                        entries[key].total += entry.amount;
                    }
                    else {
                        entries[key] = {
                            month: entry.date.getMonth(),
                            year: entry.date.getFullYear(),
                            category: entry.category,
                            total: entry.amount,
                            entries: [entry]
                        };
                    }
                });

                importEntries(entries);
            }
        }

        return false;
    }

    /**
     * Read file.
     * 
     * @param file 
     * @returns {Promise<string>}
     */
    function readFileAsText(file: File): Promise<string> {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
            reader.onerror = reject;
            reader.readAsText(file);
        });
    }

    return {
        exportAsCsv, importFromCsv
    }
}