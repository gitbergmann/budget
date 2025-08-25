<script setup lang="ts">
import { activeMonth, activeYear, handleDecrementMonth, handleIncrementMonth } from '@/util/dateStore';
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';

const {sumMonth, sumYear, sumYearSoFar, sumTotal, sumTotalSoFar } = defineProps<{
    sumMonth: number,
    sumYear: number,
    sumYearSoFar: number,
    sumTotal: number,
    sumTotalSoFar: number,
}>();

defineEmits(['increment-month', 'decrement-month']);

const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const date = new Date();

</script>

<template>
    <div class="mb-2 p-2">
        <div class="md:flex justify-center gap-4 max-w-6xl mx-auto">
            <span class="flex justify-center flex-no-wrap mb-2">
                <ChevronLeft @click="handleDecrementMonth" class="cursor-pointer mt-0.5" />
                {{ monthNames[activeMonth] }}
                <ChevronRight @click="handleIncrementMonth" class="cursor-pointer mt-0.5" />
            </span>
            <div class="flex justify-between md:justify-center gap-4 max-w-80 md:max-w-full mx-auto md:mx-0">
                <div class="md:flex gap-2">
                    <div>Month:</div> 
                    <div class="font-bold" :class="{'text-green-300': sumMonth > 0, 'text-red-400': sumMonth < 0,}">{{ sumMonth.toFixed(2) }}€</div>
                </div>
                <div class="md:flex gap-2">
                    <div>Year:</div> 
                    <div class="font-bold mr-1" :class="{'text-green-300': sumYear > 0, 'text-red-400': sumYear < 0,}">{{ sumYear.toFixed(2) }}€</div>
                    <div :class="{hidden: date.getMonth() <= activeMonth}">({{ sumYearSoFar.toFixed(2) }}€)</div>
                </div>
                <div class="md:flex gap-2">
                    <div>Total:</div> 
                    <div class="font-bold mr-1" :class="{'text-green-300': sumTotal > 0, 'text-red-400': sumTotal < 0,}">{{ sumTotal.toFixed(2) }}€</div>
                    <div :class="{hidden: date.getFullYear() <= activeYear && date.getMonth() <= activeMonth}">({{ sumTotalSoFar.toFixed(2) }}€)</div>
                </div>

            </div>
        </div>
    </div>
</template>