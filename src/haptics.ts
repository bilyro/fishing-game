/* ------------------------------- HAPTICS ---------------------------------
   Buzzes for the moments that matter. The plugin uses the phone's own motor
   in the app and navigator.vibrate on the web; where neither exists, or the
   player has turned it off, nothing happens.                                */

import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { state } from "./state";
import { strainGap } from "./tune";

function buzz(go: () => Promise<void>): void {
  if (state.settings.noVibration) return;
  // Browsers complain out loud about a buzz before the player has touched the page.
  if (!Capacitor.isNativePlatform() &&
      (typeof navigator === "undefined" || !navigator.vibrate || navigator.userActivation?.hasBeenActive === false)) return;
  go().catch(() => {});
}
const impact = (style: ImpactStyle): void => buzz(() => Haptics.impact({ style }));

export const buzzBite  = (): void => impact(ImpactStyle.Light);
export const buzzChest = (): void => impact(ImpactStyle.Light);
export const buzzGiant = (): void => impact(ImpactStyle.Medium);
export const buzzSnap  = (): void => impact(ImpactStyle.Heavy);
export const buzzLand  = (): void => buzz(() => Haptics.notification({ type: NotificationType.Success }));

let warned = -Infinity;
/** Call every step of a fight: pulses, spaced out, while the line is about to go. */
export function buzzStrain(strain: number, time: number): void {
  const gap = strainGap(strain);
  if (gap === null || time - warned < gap) return;
  warned = time;
  impact(ImpactStyle.Medium);
}
