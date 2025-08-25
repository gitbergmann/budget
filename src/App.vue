<script setup lang="ts">
import { ref, type Ref } from 'vue';
import CreateEntry from './components/CreateEntry.vue';
import Category from './components/Category.vue';
import Header from './components/Header.vue';
import Footer from './components/Footer.vue';
import Button from './components/Button.vue';
import Import from './components/Import.vue';
import { useLedger } from './composables/useLedger';
import { useCsv } from './composables/useCsv';

export type Category = 'income' | 'necessities' | 'future' | 'other';
export interface CreateData {
    category: string,
    id?: number,
    date?: Date,
    description?: string,
    amount?: number
}

const categories: Category[] = ['income', 'necessities', 'future', 'other'];
const { monthlyLedgers, sums, createEntry, updateEntry, deleteEntry } = useLedger();
const { exportAsCsv } = useCsv();

const createData: Ref<CreateData> | Ref<null> = ref(null);

/**
 * Open the create popup.
 * 
 * @param newCreateData 
 */
function openCreatePopup(newCreateData: CreateData): void {
    createData.value = newCreateData;
}

/**
 * Close the create popup.
 */
function closeCreatePopup(): void {
    createData.value = null;
}

</script>

<template>
    <Header :sumMonth="sums.month" :sumYear="sums.year" :sumYearSoFar="sums.yearSoFar" :sumTotal="sums.total"
        :sumTotalSoFar="sums.totalSoFar" />

    <div class="p-2">
        <div class="lg:flex items-start gap-4 max-w-6xl  mx-auto">
            <Category v-for="category in categories" :title="category"
                :entries="[...monthlyLedgers[category]].sort((a, b) => b.date.getTime() - a.date.getTime())"
                @open-create-popup="openCreatePopup" @delete-entry="deleteEntry" />
        </div>
    </div>

    <p class="text-center max-w-80 md:max-w-160 mx-auto p-2 mb-4">All your data is saved locally, if you clear your
        local storage everything is gone. Regular exports are recommended.</p>
    <Button class="mx-auto block mb-8" label="Export" @click="exportAsCsv()" />
    <Import />

    <CreateEntry v-if="null !== createData" :data="createData" @create-entry="createEntry" @update-entry="updateEntry"
        @close-create="closeCreatePopup" />

    <Footer />
</template>