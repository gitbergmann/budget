<script setup lang="ts">
import type { Category } from '@/App.vue';
import { addFloats } from '@/util/add';
import type { Entry } from '@/util/io';
import { CirclePlus } from 'lucide-vue-next';
import { computed, ref } from 'vue';

interface Props {
    title: Category
    entries: Entry[]
}

const { title, entries } = defineProps<Props>();
const emit = defineEmits(['open-create-popup', 'delete-entry']);

const show = ref(true);

const amount = computed(() => {
    return entries.reduce((sum, entry) => addFloats(sum, entry.amount), 0);
})

/**
 * Formate date to dd.mm.yyyy
 * 
 * @param date 
 */
function formatDate(date: Date) {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}.${month}.${year}`;
}

/**
 * Asks for confirmation before emitting delete.
 * 
 * @param id 
 * @param date 
 * @param category 
 * @param amount 
 */
function handleDelete(id: number, date: Date, category: Category, amount: number): void {
    if(confirm("Do you really want to delete this entry?")) {
        emit('delete-entry', id, date, category, amount);
    }
}
</script>

<template>
    <div class="border rounded p-2 border-gray-700 w-full max-w-80 mx-auto mb-4">
        <div :class="`flex justify-between ${show && entries.length ? 'border-b mb-2 pb-2' : ''} border-gray-700`">
            <div @click="show = !show" class="cursor-pointer">
                <span class="mr-2 capitalize">{{ title }}</span>
                <span>{{ amount.toFixed(2) }}</span>€
            </div>
            <button @click="$emit('open-create-popup', { category: title })" class="text-white cursor-pointer hover:text-green-300"><CirclePlus /></button>
        </div>
        <ul v-show="show">
            <li v-for="(entry) in entries" :key="entry.id" class="mb-2 group">
                <div class="flex justify-between">
                    <span class="cursor-pointer"
                        @click="$emit('open-create-popup', { category: title, id: entry.id, date: entry.date, description: entry.description, amount: entry.amount })">{{
                            entry.description }}</span>
                    <span>{{ entry.amount.toFixed(2) }}€</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-gray-500 text-sm">
                        {{ formatDate(entry.date) }}
                    </span>
                    <span @click="handleDelete(entry.id, entry.date, title, entry.amount)"
                        class="text-gray-500 text-sm cursor-pointer hidden touch:block group-hover:block">
                        Remove
                    </span>
                </div>
            </li>
        </ul>
    </div>
</template>