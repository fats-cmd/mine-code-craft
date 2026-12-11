import { initialValley, parseValley } from "@mcc/shared"

/** Where First Light's progress lives in this browser (guests have no account yet). */
export const VALLEY_KEY = "mcc.firstlight.v1"

/** Saved First Light progress in this browser (also read before joining, to pick the spawn). */
export function loadValley() {
    try {
        return parseValley(JSON.parse(localStorage.getItem(VALLEY_KEY) ?? "null"))
    } catch {
        return initialValley()
    }
}
