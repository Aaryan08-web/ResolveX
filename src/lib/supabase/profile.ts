import type { Locale } from "@/components/shared/LanguageProvider";

export interface CitizenProfileEditableFields {
  full_name: string;
  preferred_language: Locale;
  locality: string | null;
  onboarding_completed: boolean;
  updated_at: string;
}

/**
 * Strictly whitelists citizen-editable profile fields.
 * Never includes `role` or `department_id` so citizens cannot escalate privileges.
 */
export function buildCitizenProfileUpdate(input: {
  fullName: string;
  preferredLanguage: Locale;
  locality?: string | null;
  onboardingCompleted: boolean;
}): CitizenProfileEditableFields {
  return {
    full_name: input.fullName.trim(),
    preferred_language: input.preferredLanguage,
    locality: input.locality?.trim() || null,
    onboarding_completed: input.onboardingCompleted,
    updated_at: new Date().toISOString(),
  };
}
