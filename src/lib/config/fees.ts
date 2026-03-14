import {
  PLATFORM_FEE_PERCENT,
  CREATOR_BUDGET_PERCENT,
} from "./constants";

/**
 * Calculate the platform fee for a given deposit amount.
 *
 * Currently 20% of the total deposited amount.
 *
 * @param amount - The total deposited amount
 * @returns The platform fee portion
 */
export function calculatePlatformFee(amount: number): number {
  return amount * PLATFORM_FEE_PERCENT;
}

/**
 * Calculate the creator budget (amount available for payouts) from a deposit.
 *
 * Currently 80% of the total deposited amount.
 *
 * @param amount - The total deposited amount
 * @returns The creator budget portion
 */
export function calculateCreatorBudget(amount: number): number {
  return amount * CREATOR_BUDGET_PERCENT;
}
