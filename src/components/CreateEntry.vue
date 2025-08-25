<script setup lang="ts">
import { computed, ref } from 'vue';
import Input from './Input.vue';
import { activeMonth, activeYear } from '@/util/dateStore';
import type { CreateData } from '@/App.vue';
import Button from './Button.vue';

const { data } = defineProps<{ data: CreateData }>();
const emit = defineEmits(['create-entry', 'update-entry', 'close-create']);

const amount = ref(data.amount ?? 0);
const description = ref(data.description ?? "");
const selectedCategory = ref(data.category.charAt(0).toUpperCase() + data.category.slice(1));

/**
 * Use the current date as pre-select,
 * unless it's not the current month,
 * then use the first.
 */
const preSelectedDate = data.date ?? new Date();
if (activeMonth.value !== preSelectedDate.getMonth()) {
    preSelectedDate.setDate(1);
}
preSelectedDate.setMonth(activeMonth.value);
preSelectedDate.setFullYear(activeYear.value);

/**
 * Make sure the date is in the correct format
 * for the input.
 */
const date = ref(preSelectedDate);
const dateString = computed({
    get() {
        return date.value.toISOString().substring(0, 10)
    },
    set(val) {
        date.value = new Date(val)
    }
});


/**
 * Handle save by emitting create-entry.
 * Emits close-create if plusOne is false.
 * 
 * @param plusOne 
 */
function handleSave(plusOne: boolean = false): void {
    if (data.id) {
        emit('update-entry', data.id, selectedCategory.value.toLowerCase(), data.category, date.value, data.date, description.value, Number(amount.value), data.amount);
    }
    else {
        emit('create-entry', selectedCategory.value.toLowerCase(), date.value, description.value, Number(amount.value));
    }

    if (plusOne) {
        amount.value = 0;
        description.value = "";
    }
    else {
        emit('close-create');
    }
}
</script>

<template>
    <div class="fixed top-0 left-0 right-0 bottom-0 h-svh w-full">
        <div class="absolute top-0 left-0 right-0 bottom-0 h-svh w-full bg-black opacity-40 z-0"></div>
        <div
            class="absolute top-1/2 left-1/2 -translate-1/2 z-10 w-full max-w-128 bg-black p-4 rounded border border-gray-700">
            <form>
                <h2 class="mb-4 font-bold">Create entry</h2>

                <label class="block mb-2">Category
                    <select class="block mt-1 border bg-black border-gray-700 rounded p-1" v-model="selectedCategory">
                        <option disabled value="">Chose a category</option>
                        <option>Income</option>
                        <option>Necessities</option>
                        <option>Future</option>
                        <option>Other</option>
                    </select>
                </label>

                <Input label="Date" v-model="dateString" type="date" />
                <Input label="Description" v-model.trim="description" type="text" placeholder="Rent" />
                <Input label="Amount" v-model="amount" type="number" step="1" min="0" />

                <div class="mt-4 flex justify-between">
                    <button class="bg-gray-400 px-4 py-1 rounded cursor-pointer hover:bg-gray-500"
                        @click.prevent="$emit('close-create')">Cancel</button>
                    <div>
                        <Button v-if="!data.id" @click.prevent="handleSave(true)" label="Save +1" class="mr-2" />
                        <Button @click.prevent="handleSave()" label="Save" />
                    </div>
                </div>
            </form>
        </div>
    </div>
</template>