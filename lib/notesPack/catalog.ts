// Paid notes pack catalogue: pure logic only, no env, no I/O.
// Mirrors lib/paper/printAccess.ts: the server decides price and shape,
// the client only names a pack and topics. Amounts are never trusted
// Pricing (2026-12-17): HK$39 for 1 topic, HK$99 for 3 topics.
// Topics may come from one subject or mix subjects.
// from the client.

import { notesSubject } from "./subjects";

export type NotesPackCode = "single" | "three";
export type NotesLanguage = "zh" | "en";

export interface NotesSelection {
  subject: string;
  topic: string;
  language: NotesLanguage;
}

/** Stable key for one sellable topic, e.g. "math/quadratic_equations". */
export function topicKey(subject: string, topic: string): string {
  return `${subject}/${topic}`;
}

// Sellable topics (2026-12-26): generated from the approved overwrite
// manifest (500 files, 23 subjects, 296 topics: 204 bilingual and 92
// single-language). Music and visual arts are not sold. The
// tester-only gate and PAID_NOTES_SUBJECTS still apply on top of this
// whitelist; public sale is not open.
export const PAID_NOTES_TOPIC_WHITELIST: readonly string[] = [
  "bafs/basics_of_accounting",
  "bafs/basics_of_management",
  "bafs/basics_of_personal_financial_management",
  "bafs/business_environment",
  "bafs/cost_accounting",
  "bafs/financial_accounting",
  "bafs/financial_management",
  "bafs/human_resources_management",
  "bafs/introduction_to_management",
  "bafs/marketing_management",
  "biology/applied_ecology",
  "biology/biotechnology",
  "biology/cells_and_molecules_of_life",
  "biology/genetics_and_evolution",
  "biology/health_and_diseases",
  "biology/human_physiology_regulation_and_control",
  "biology/microorganisms_and_humans",
  "biology/organisms_and_environment",
  "chemistry/acids_bases",
  "chemistry/analytical_chemistry",
  "chemistry/chemical_equilibrium",
  "chemistry/chemical_reactions_and_energy",
  "chemistry/chemistry_of_carbon_compounds",
  "chemistry/fossil_fuels_carbon_compounds",
  "chemistry/industrial_chemistry",
  "chemistry/materials_chemistry",
  "chemistry/metals",
  "chemistry/microscopic_world_1",
  "chemistry/microscopic_world_2",
  "chemistry/patterns_in_the_chemical_world",
  "chemistry/planet_earth",
  "chemistry/rate_of_reaction",
  "chemistry/redox_reactions_chemical_cells_electrolysis",
  "chinese-history/compulsory_part_a_ancient_to_mid_19c",
  "chinese-history/compulsory_part_b_mid_19c_to_late_20c",
  "chinese-history/elective_unit1_traditional_culture",
  "chinese-history/elective_unit2_region_resources",
  "chinese-history/elective_unit3_intellectuals",
  "chinese-history/elective_unit4_institutions_politics",
  "chinese-history/elective_unit5_religion_culture",
  "chinese-history/elective_unit6_women_status",
  "chinese-literature/paper1_creative_writing",
  "chinese-literature/set_work_cuo_wu",
  "chinese-literature/set_work_deng_gao",
  "chinese-literature/set_work_duan_ge_xing",
  "chinese-literature/set_work_fa_chang",
  "chinese-literature/set_work_guiqulai_ci",
  "chinese-literature/set_work_hongmen_hui",
  "chinese-literature/set_work_jiang_jin_jiu",
  "chinese-literature/set_work_jianjia",
  "chinese-literature/set_work_jie_wai_sun_jia_mu",
  "chinese-literature/set_work_jin_xue_jie",
  "chinese-literature/set_work_nan_xiang_zi",
  "chinese-literature/set_work_paoding_jieniu",
  "chinese-literature/set_work_qi_tian_le",
  "chinese-literature/set_work_qian_chibi_fu",
  "chinese-literature/set_work_qihuan_jinwen",
  "chinese-literature/set_work_que_lian",
  "chinese-literature/set_work_ri_chu",
  "chinese-literature/set_work_shejiang",
  "chinese-literature/set_work_shu",
  "chinese-literature/set_work_si_shui",
  "chinese-literature/set_work_suqin_yuezong",
  "chinese-literature/set_work_wan",
  "chinese-literature/set_work_wo_de_si_ge_jia_xiang_di",
  "chinese-literature/set_work_xi_hu_qi_yue_ban",
  "chinese-literature/set_work_yao",
  "chinese-literature/set_work_ye_xing_chuan_qiu_si",
  "chinese-literature/set_work_zhan_cheng_nan",
  "chinese-literature/set_work_zuiweng_ting_ji",
  "chinese/p2_writing_essay",
  "chinese/p2_writing_practical",
  "chinese/reading_classical",
  "chinese/reading_unseen",
  "csd/cs_theme1",
  "csd/cs_theme2",
  "csd/cs_theme3",
  "design-tech/automation",
  "design-tech/creative_digital_media",
  "design-tech/design_and_innovation",
  "design-tech/design_implementation_and_material_processing",
  "design-tech/electronics",
  "design-tech/technological_principles",
  "design-tech/value_and_impact",
  "design-tech/visualisation_and_cad_modelling",
  "economics/basic_economic_concepts",
  "economics/competition_and_market_structure",
  "economics/efficiency_equity_and_the_role_of_government",
  "economics/extension_of_trade_theory_economic_growth_and_development",
  "economics/firms_and_production",
  "economics/international_trade_and_finance",
  "economics/macroeconomic_problems_and_policies",
  "economics/market_and_price",
  "economics/measurement_of_economic_performance",
  "economics/money_and_banking",
  "economics/monopoly_pricing_anticompetitive_behaviours_competition_policy",
  "economics/national_income_determination_and_price_level",
  "english-literature/genres_films",
  "english-literature/genres_novels",
  "english-literature/genres_plays",
  "english-literature/genres_poetry",
  "english-literature/genres_short_stories",
  "english-literature/set_texts_films_chinatown",
  "english-literature/set_texts_films_life_of_pi",
  "english-literature/set_texts_films_the_painted_veil",
  "english-literature/set_texts_films_the_remains_of_the_day",
  "english-literature/set_texts_films_vertigo",
  "english-literature/set_texts_novels_brodie",
  "english-literature/set_texts_novels_rebecca",
  "english-literature/set_texts_plays_merchant_of_venice",
  "english-literature/set_texts_plays_top_girls",
  "english-literature/set_texts_poetry_buffalo_bills",
  "english-literature/set_texts_poetry_crow_and_the_birds",
  "english-literature/set_texts_poetry_full_moon_and_little_frieda",
  "english-literature/set_texts_poetry_head_of_english",
  "english-literature/set_texts_poetry_in_mrs_tilschers_class",
  "english-literature/set_texts_poetry_it_doesnt_matter",
  "english-literature/set_texts_poetry_like_rain_it_sounded_till_it_curved",
  "english-literature/set_texts_poetry_maggie_and_milly_and_molly_and_may",
  "english-literature/set_texts_poetry_nobody_loses_all_the_time",
  "english-literature/set_texts_poetry_number_106",
  "english-literature/set_texts_poetry_recognition",
  "english-literature/set_texts_poetry_speech_balloon",
  "english-literature/set_texts_poetry_there_came_a_wind_like_a_bugle",
  "english-literature/set_texts_poetry_theres_a_certain_slant_of_light",
  "english-literature/set_texts_poetry_thrushes",
  "english-literature/set_texts_short_stories_a_family_supper",
  "english-literature/set_texts_short_stories_i_can_speak",
  "english-literature/set_texts_short_stories_parsons_pleasure",
  "english-literature/set_texts_short_stories_sweetness",
  "english-literature/set_texts_short_stories_thank_you_mam",
  "english-literature/set_texts_short_stories_the_daemon_lover",
  "english-literature/set_texts_short_stories_the_paper_menagerie",
  "english-literature/set_texts_short_stories_the_story_of_an_hour",
  "english-literature/strands_appreciation_and_response",
  "english-literature/strands_knowledge_of_literary_forms_and_conventions",
  "english-literature/strands_language_enhancement",
  "english-literature/teaching_units_drama",
  "english-literature/teaching_units_film",
  "english-literature/teaching_units_literary_appreciation",
  "english-literature/teaching_units_poetry",
  "english-literature/teaching_units_prose_fiction",
  "english-literature/teaching_units_schools_of_literary_criticism",
  "english/p1_inference",
  "english/p1_reading_parta",
  "english/p1_reading_partb",
  "english/p2_writing_parta",
  "english/p2_writing_partb",
  "ethics-religious/buddhism_doctrine",
  "ethics-religious/buddhism_history",
  "ethics-religious/buddhism_practice",
  "ethics-religious/christianity_continuation",
  "ethics-religious/christianity_doctrine",
  "ethics-religious/christianity_history_development",
  "ethics-religious/faiths_in_action",
  "ethics-religious/normative_ethics",
  "ethics-religious/personal_social_bioethics",
  "ethics-religious/personal_social_business_economic_ethics",
  "ethics-religious/personal_social_environmental_ethics",
  "ethics-religious/personal_social_human_rights",
  "ethics-religious/personal_social_life_and_death",
  "ethics-religious/personal_social_media_ethics",
  "ethics-religious/personal_social_sex_partnership_family",
  "geography/building_a_sustainable_city",
  "geography/changing_industrial_location",
  "geography/climate_change",
  "geography/combating_famine",
  "geography/disappearing_green_canopy",
  "geography/dynamic_earth",
  "geography/managing_river_and_coastal_environments",
  "geography/opportunities_and_risks",
  "geography/regional_study_of_zhujiang_delta",
  "geography/transport_development_planning_management",
  "geography/weather_and_climate",
  "health-management/community_and_social_care_services_extension",
  "health-management/current_issues_of_health_and_social_care",
  "health-management/health_promotion_care_in_action",
  "health-management/health_promotion_health_maintenance_services_extension",
  "health-management/local_global_health_social_care_contexts",
  "health-management/personal_development_lifespan",
  "health-management/promoting_maintaining_community_health_social_care",
  "health-management/responding_to_health_social_care_needs",
  "history/hist_source",
  "history/introduction_making_of_modern_world",
  "history/major_conflicts_quest_for_peace",
  "history/modernisation_transformation_of_china",
  "history/modernisation_transformation_of_hong_kong",
  "history/modernisation_transformation_of_japan",
  "history/modernisation_transformation_of_southeast_asia",
  "history/quest_for_cooperation_and_prosperity",
  "ict/algorithm_and_programming",
  "ict/computational_thinking_and_programming",
  "ict/computer_system_fundamentals",
  "ict/databases",
  "ict/information_processing",
  "ict/internet_and_its_applications",
  "ict/social_implications",
  "ict/technological_innovations",
  "ict/web_application_development",
  "m1/m1_applications_of_binomial_and_poisson_distributions",
  "m1/m1_applications_of_differentiation",
  "m1/m1_applications_of_the_normal_distribution",
  "m1/m1_approximation_of_definite_integrals_using_the_trapezoidal_rule",
  "m1/m1_binomial_distribution",
  "m1/m1_binomial_expansion",
  "m1/m1_conditional_probability_and_bayes_theorem",
  "m1/m1_confidence_interval",
  "m1/m1_definite_integration",
  "m1/m1_derivative_of_a_function",
  "m1/m1_differentiation_of_a_function",
  "m1/m1_exponential_and_logarithmic_functions",
  "m1/m1_inquiry_and_investigation",
  "m1/m1_normal_distribution_definition_and_properties",
  "m1/m1_poisson_distribution",
  "m1/m1_probability",
  "m1/m1_sampling_distribution",
  "m1/m1_second_derivative",
  "m1/m1_standardisation_of_a_normal_variable_and_use_of_normal_table",
  "m2/m2_applications_of_definite_integration",
  "m2/m2_applications_of_differentiation",
  "m2/m2_applications_of_vectors",
  "m2/m2_binomial_theorem",
  "m2/m2_definite_integration",
  "m2/m2_determinants",
  "m2/m2_differentiation",
  "m2/m2_indefinite_integration",
  "m2/m2_inquiry_and_investigation",
  "m2/m2_introduction_to_e",
  "m2/m2_introduction_to_vectors",
  "m2/m2_limits",
  "m2/m2_mathematical_induction",
  "m2/m2_matrices",
  "m2/m2_more_trigonometric_functions",
  "m2/m2_odd_and_even_functions",
  "m2/m2_scalar_product_and_vector_product",
  "m2/m2_systems_of_linear_equations",
  "math/arith_geo_sequences",
  "math/basic_properties_of_circles",
  "math/equations_of_circles",
  "math/equations_straight_lines",
  "math/exp_log_functions",
  "math/functions_graphs",
  "math/further_applications",
  "math/inequalities_linear_programming",
  "math/loci",
  "math/measures_of_dispersion",
  "math/more_about_probability",
  "math/more_about_trigonometry",
  "math/more_equations",
  "math/more_graphs_functions",
  "math/more_polynomials",
  "math/permutations_combinations",
  "math/quadratic_equations",
  "math/uses_and_abuses_of_statistics",
  "math/variations",
  "pe/fitness_nutrition",
  "pe/history_development",
  "pe/human_body",
  "pe/movement_analysis",
  "pe/psychological_skills",
  "pe/social_aspects",
  "pe/sport_recreation_management",
  "pe/sports_injuries",
  "pe/training_physiology",
  "physics/astronomy_space_science",
  "physics/atomic_world",
  "physics/electricity_magnetism",
  "physics/energy_and_use_of_energy",
  "physics/force_motion",
  "physics/heat_gases",
  "physics/mechanics",
  "physics/medical_physics",
  "physics/radioactivity_nuclear_energy",
  "physics/wave_motion",
  "technology-living/apparel_industry",
  "technology-living/consumer_behaviour_clothing",
  "technology-living/consumer_behaviour_food",
  "technology-living/culture_and_fashion_design",
  "technology-living/family_dimension_clothing",
  "technology-living/family_dimension_food",
  "technology-living/fashion_design_basics",
  "technology-living/food_culture",
  "technology-living/food_preparation_technology",
  "technology-living/food_product_development",
  "technology-living/food_science_technology_extended",
  "technology-living/nutrition_diet_and_health",
  "technology-living/textiles_and_clothing_technology",
  "technology-living/textiles_and_textile_technology",
  "ths/customer_relations_and_services",
  "ths/destination_geography",
  "ths/hospitality_marketing",
  "ths/introduction_to_hospitality",
  "ths/introduction_to_tourism",
  "ths/mice",
  "ths/theme_parks_and_attractions",
  "ths/trends_and_issues",
];

const PAID_NOTES_TOPIC_WHITELIST_SET: ReadonlySet<string> = new Set(
  PAID_NOTES_TOPIC_WHITELIST,
);

/** Subjects with at least one whitelisted topic (23; no music/visual arts). */
export const PAID_NOTES_WHITELIST_SUBJECTS: readonly string[] = [
  "bafs",
  "biology",
  "chemistry",
  "chinese",
  "chinese-history",
  "chinese-literature",
  "csd",
  "design-tech",
  "economics",
  "english",
  "english-literature",
  "ethics-religious",
  "geography",
  "health-management",
  "history",
  "ict",
  "m1",
  "m2",
  "math",
  "pe",
  "physics",
  "technology-living",
  "ths",
];

export function isWhitelistedTopic(subject: string, topic: string): boolean {
  return PAID_NOTES_TOPIC_WHITELIST_SET.has(topicKey(subject, topic));
}

export interface NotesProduct {
  code: NotesPackCode;
  topicCount: number;
  amountCents: number;
  currency: "hkd";
  priceEnv: string;
  nameZh: string;
  nameEn: string;
}

export const NOTES_PRODUCTS: Record<NotesPackCode, NotesProduct> = {
  single: {
    code: "single",
    topicCount: 1,
    amountCents: 3900,
    currency: "hkd",
    priceEnv: "STRIPE_NOTES_PRICE_SINGLE",
    nameZh: "DSE Level Up 筆記整理列印包（1 個課題）",
    nameEn: "DSE Level Up Notes Print Pack (1 topic)",
  },
  three: {
    code: "three",
    topicCount: 3,
    amountCents: 9900,
    currency: "hkd",
    priceEnv: "STRIPE_NOTES_PRICE_THREE",
    nameZh: "DSE Level Up 筆記整理列印包（3 個課題）",
    nameEn: "DSE Level Up Notes Print Pack (3 topics)",
  },
};

// Subject ids are lowercase slugs (e.g. "biology", "chinese-history").
// The slug shape also keeps Stripe metadata encoding unambiguous.
const SUBJECT_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
// Topic ids match notes_files.topic slugs (e.g. "quadratic_equations").
const TOPIC_RE = /^[a-z0-9][a-z0-9_-]{0,79}$/;

export function isTopicSlug(value: unknown): value is string {
  return typeof value === "string" && TOPIC_RE.test(value);
}
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

export type SelectionResult =
  | { ok: true; product: NotesProduct; selections: NotesSelection[] }
  | { ok: false; error: string };

// Validate a checkout request body against the launched-subject whitelist.
// allowedSubjects comes from PAID_NOTES_SUBJECTS; empty means nothing is
// on sale, so every checkout is refused.
export function validateSelection(
  input: unknown,
  allowedSubjects: readonly string[],
): SelectionResult {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "invalid_request" };
  }
  const body = input as Record<string, unknown>;
  const pack = body.pack;
  if (pack !== "single" && pack !== "three") {
    return { ok: false, error: "invalid_pack" };
  }
  const product = NOTES_PRODUCTS[pack];
  const raw = body.selections;
  if (!Array.isArray(raw) || raw.length !== product.topicCount) {
    return { ok: false, error: "invalid_selection_count" };
  }
  const allowed = new Set(allowedSubjects);
  const seen = new Set<string>();
  const selections: NotesSelection[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") {
      return { ok: false, error: "invalid_selection" };
    }
    const { subject, topic, language } = item as Record<string, unknown>;
    if (typeof subject !== "string" || !SUBJECT_RE.test(subject)) {
      return { ok: false, error: "invalid_subject" };
    }
    if (!isTopicSlug(topic)) {
      return { ok: false, error: "invalid_topic" };
    }
    if (language !== "zh" && language !== "en") {
      return { ok: false, error: "invalid_language" };
    }
    if (!allowed.has(subject)) {
      return { ok: false, error: "subject_not_on_sale" };
    }
    if (!isWhitelistedTopic(subject, topic)) {
      return { ok: false, error: "topic_not_on_sale" };
    }
    const meta = notesSubject(subject);
    if (!meta) {
      return { ok: false, error: "invalid_subject" };
    }
    // Single-language subjects only sell their answering-language edition;
    // a bilingual subject accepts either as the preferred edition and the
    // grant expands to both (see expandGrantSelections).
    if (!meta.languages.includes(language)) {
      return { ok: false, error: "language_not_available" };
    }
    const key = topicKey(subject, topic);
    if (seen.has(key)) {
      return { ok: false, error: "duplicate_topic" };
    }
    seen.add(key);
    selections.push({ subject, topic, language });
  }
  return { ok: true, product, selections };
}

// Stripe metadata is flat strings (max 500 chars per value). Selections
// encode as "biology:cells:zh,math:probability:en"; slugs contain no
// ":" or "," so decoding is exact.
export function encodeSelections(selections: readonly NotesSelection[]): string {
  return selections
    .map((s) => `${s.subject}:${s.topic}:${s.language}`)
    .join(",");
}

export function decodeSelections(value: unknown): NotesSelection[] | null {
  if (typeof value !== "string" || value.length === 0 || value.length > 500) {
    return null;
  }
  const selections: NotesSelection[] = [];
  const seen = new Set<string>();
  for (const part of value.split(",")) {
    const [subject, topic, language, extra] = part.split(":");
    if (
      extra !== undefined ||
      !subject ||
      !SUBJECT_RE.test(subject) ||
      !isTopicSlug(topic) ||
      (language !== "zh" && language !== "en") ||
      seen.has(topicKey(subject, topic))
    ) {
      return null;
    }
    seen.add(topicKey(subject, topic));
    selections.push({ subject, topic, language });
  }
  return selections;
}

export interface NotesCheckoutSessionLike {
  mode?: string | null;
  payment_status?: string | null;
  currency?: string | null;
  amount_total?: number | null;
  client_reference_id?: string | null;
  metadata?: Record<string, string> | null;
}

export type CheckoutValidation =
  | {
      ok: true;
      product: NotesProduct;
      userId: string;
      selections: NotesSelection[];
      version: string;
    }
  | { ok: false; error: string };

// Webhook-side validation of a completed Checkout Session. Everything the
// entitlement grant depends on is re-checked against server constants:
// kind, pack, amount, currency, payment status, user binding, selection
// count. The launched-subject whitelist is deliberately NOT re-checked
// here: a paid order must still be fulfilled if the whitelist changed
// between checkout and webhook delivery.
export function validateNotesCheckout(
  session: NotesCheckoutSessionLike,
): CheckoutValidation {
  const metadata = session.metadata ?? {};
  if (metadata.kind !== "notes_pack") {
    return { ok: false, error: "wrong_kind" };
  }
  const pack = metadata.pack;
  if (pack !== "single" && pack !== "three") {
    return { ok: false, error: "invalid_pack" };
  }
  const product = NOTES_PRODUCTS[pack];
  if (session.mode !== "payment") {
    return { ok: false, error: "invalid_mode" };
  }
  if (session.payment_status !== "paid") {
    return { ok: false, error: "not_paid" };
  }
  if (session.currency !== product.currency) {
    return { ok: false, error: "invalid_currency" };
  }
  if (session.amount_total !== product.amountCents) {
    return { ok: false, error: "amount_mismatch" };
  }
  const userId = metadata.user_id;
  if (!isUuid(userId) || session.client_reference_id !== userId) {
    return { ok: false, error: "user_mismatch" };
  }
  const selections = decodeSelections(metadata.selections);
  if (!selections || selections.length !== product.topicCount) {
    return { ok: false, error: "invalid_selections" };
  }
  const version = metadata.version;
  if (typeof version !== "string" || !/^[A-Za-z0-9._-]{1,64}$/.test(version)) {
    return { ok: false, error: "invalid_version" };
  }
  return { ok: true, product, userId, selections, version };
}

// Entitlements actually granted for a paid selection. Bilingual subjects
// include both editions at no extra charge (product definition,
// 2026-12-16 plan); single-language subjects grant only their own edition.
// Checkout availability and already-owned checks use the same expansion so
// the shop never sells half a pack or charges twice for one edition.
export function expandGrantSelections(
  selections: readonly NotesSelection[],
): NotesSelection[] {
  const expanded: NotesSelection[] = [];
  for (const selection of selections) {
    const meta = notesSubject(selection.subject);
    const languages = meta ? meta.languages : [selection.language];
    for (const language of languages) {
      expanded.push({
        subject: selection.subject,
        topic: selection.topic,
        language,
      });
    }
  }
  return expanded;
}

// One entitlement row covers one topic (both editions for bilingual
// subjects). A legacy row with topic=null covered a whole subject under
// the old per-subject pricing; it still covers every topic of that
// subject so an old purchase is never narrowed by this change.
export function entitlementCoversTopic(
  entitlement: { subject: string; topic: string | null },
  subject: string,
  topic: string,
): boolean {
  return (
    entitlement.subject === subject &&
    (entitlement.topic === null || entitlement.topic === topic)
  );
}

// How many topics of an order a cumulative refund should have revoked.
// Full refund revokes all; a partial refund revokes one topic per
// per-topic share refunded (HK$39 of a single, HK$33 of a three-pack).
// A remainder that is not a whole share revokes nothing extra and is
// left for manual handling.
export function refundRevocationTarget(
  refundedCents: number,
  chargeCents: number,
  amountCents: number,
  topicCount: number,
): number {
  if (topicCount <= 0) return 0;
  if (refundedCents >= chargeCents) return topicCount;
  const perTopicCents = Math.round(amountCents / topicCount);
  if (perTopicCents <= 0) return 0;
  return Math.min(topicCount, Math.floor(refundedCents / perTopicCents));
}
