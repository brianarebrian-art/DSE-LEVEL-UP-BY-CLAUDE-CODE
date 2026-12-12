/**
 * 中央科目映射：前端科目 id（連字號，API 表面）→ Supabase `questions.subject`
 * slug（底線）。全站只有呢一張表；bankCache、題量聚合、PILOT 名單都由佢衍生，
 * 唔好再喺其他地方寫死 slug 對照。
 *
 * - `db: null` = 題庫未有呢科，唔好查 DB、唔好扮有題。（音樂 2026-12-12 已同步上線，db='music'。）
 * - M1／M2 喺 DB 係 `subject='math'` 入面靠 topic 前綴分；必修 math 要篩走
 *   `m1_`／`m2_` 課題，唔好混入延伸題。
 * - 呢個檔案係純數據，server／client 共用。
 */

export interface SubjectDbMapping {
  db: string
  topicPrefix?: string
  /** 必修 math 專用：篩走呢啲 topic 前綴。 */
  excludeTopicPrefixes?: readonly string[]
}

export const FRONTEND_TO_DB: Readonly<Record<string, SubjectDbMapping | null>> = {
  math: { db: 'math', excludeTopicPrefixes: ['m1_', 'm2_'] },
  m1: { db: 'math', topicPrefix: 'm1_' },
  m2: { db: 'math', topicPrefix: 'm2_' },
  physics: { db: 'physics' },
  chemistry: { db: 'chemistry' },
  biology: { db: 'biology' },
  english: { db: 'english' },
  chinese: { db: 'chinese' },
  bafs: { db: 'bafs' },
  ict: { db: 'ict' },
  economics: { db: 'economics' },
  csd: { db: 'citizenship' },
  'chinese-history': { db: 'chinese_history' },
  history: { db: 'history' },
  geography: { db: 'geography' },
  'chinese-literature': { db: 'chinese_literature' },
  'english-literature': { db: 'literature_in_english' },
  'ethics-religious': { db: 'ethics_and_religious_studies' },
  ths: { db: 'tourism_and_hospitality' },
  'health-management': { db: 'health_management_and_social_care' },
  'design-tech': { db: 'design_and_applied_technology' },
  'visual-arts': { db: 'visual_arts' },
  music: { db: 'music' },
  pe: { db: 'physical_education' },
  'technology-living': { db: 'technology_and_living' },
}

/** 前端 id → DB 映射；未知 id 或未上線科回 null。 */
export function subjectDbMapping(frontendId: string): SubjectDbMapping | null {
  return FRONTEND_TO_DB[frontendId] ?? null
}

/** 呢科喺題庫入面有冇對應 slug。 */
export function subjectHasBank(frontendId: string): boolean {
  return subjectDbMapping(frontendId) !== null
}

/** DB slug + topic → 前端 id（題量聚合 remap 用）。查唔到回 null。 */
export function frontendIdForDbTopic(dbSubject: string, topic: string): string | null {
  if (dbSubject === 'math') {
    if (topic.startsWith('m1_')) return 'm1'
    if (topic.startsWith('m2_')) return 'm2'
    return 'math'
  }
  for (const [frontendId, mapping] of Object.entries(FRONTEND_TO_DB)) {
    if (mapping && mapping.db === dbSubject && !mapping.topicPrefix) return frontendId
  }
  return null
}

/** topic 係咪屬於呢個前端科目（m1／m2 前綴、math 篩走延伸）。 */
export function topicBelongsToFrontendSubject(frontendId: string, topic: string): boolean {
  const mapping = subjectDbMapping(frontendId)
  if (!mapping) return false
  if (mapping.topicPrefix) return topic.startsWith(mapping.topicPrefix)
  if (mapping.excludeTopicPrefixes?.some((p) => topic.startsWith(p))) return false
  return true
}

/**
 * 舊課題 slug → DB topic slug（連結兼容）。舊 topicCatalog 用嘅 id 同 DB
 * 課題 slug 唔同嗰啲，舊連結 `?topic=locus` 要去到啱嘅課題，唔好 404。
 * Key 係前端科目 id，入面係舊 slug → DB slug。只列確實對得上嘅；
 * 對唔上嘅舊 slug 唔好估，寧願空池都唔好出錯課題嘅題。
 */
export const TOPIC_ALIASES: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  math: {
    locus: 'loci', variation: 'variations', circles: 'basic_properties_of_circles',
    coordinate_geometry: 'equations_straight_lines', functions: 'functions_graphs',
    logarithms: 'exp_log_functions', sequences: 'arith_geo_sequences',
    arithmetic_sequence: 'arith_geo_sequences', geometric_sequence: 'arith_geo_sequences',
    permutation_combination: 'permutations_combinations', probability: 'more_about_probability',
    trigonometry: 'more_about_trigonometry', inequalities: 'inequalities_linear_programming',
    statistics: 'measures_of_dispersion', polynomials: 'more_polynomials',
  },
  m1: {
    binomial: 'm1_binomial_expansion', binomial_expansion: 'm1_binomial_expansion',
    binomial_distribution: 'm1_binomial_distribution',
    differentiation: 'm1_differentiation_of_a_function',
    integration: 'm1_definite_integration',
    exp_log_calculus: 'm1_exponential_and_logarithmic_functions',
    normal_distribution: 'm1_normal_distribution_definition_and_properties',
    m1_normal_calc: 'm1_applications_of_the_normal_distribution',
    probability_dist: 'm1_binomial_distribution',
    statistics_inference: 'm1_confidence_interval',
    calculus_app: 'm1_applications_of_differentiation',
  },
  m2: {
    differentiation: 'm2_differentiation', integration: 'm2_definite_integration',
    limits: 'm2_limits', matrices: 'm2_matrices', vectors: 'm2_introduction_to_vectors',
    m2_vectors_3d: 'm2_applications_of_vectors',
    mathematical_induction: 'm2_mathematical_induction',
    binomial_theorem: 'm2_binomial_theorem', linear_systems: 'm2_systems_of_linear_equations',
    calculus_app: 'm2_applications_of_differentiation',
  },
  physics: {
    mechanics: 'mechanics', electricity: 'electricity_magnetism', heat: 'heat_gases',
    waves: 'wave_motion', radioactivity: 'radioactivity_nuclear_energy',
    kinematics: 'force_motion', work_energy: 'energy_and_use_of_energy',
  },
  chemistry: {
    acids_bases: 'acids_bases', redox: 'redox_reactions_chemical_cells_electrolysis',
    rates_energy: 'rate_of_reaction', bonding: 'microscopic_world_1',
    periodic_table: 'patterns_in_the_chemical_world', organic: 'chemistry_of_carbon_compounds',
  },
  biology: {
    cells: 'cells_and_molecules_of_life', genetics: 'genetics_and_evolution',
    human_body: 'human_physiology_regulation_and_control', coordination: 'human_physiology_regulation_and_control',
    ecology: 'organisms_and_environment',
  },
  english: { reading: 'p1_reading_parta', paper1_reading: 'p1_reading_parta' },
  chinese: {
    classical: 'reading_classical', comprehension: 'reading_unseen',
    practical_writing: 'p2_writing_practical', argument_essay: 'p2_writing_essay',
    narrative_essay: 'p2_writing_essay', descriptive_essay: 'p2_writing_essay',
  },
  bafs: {
    business_env: 'business_environment', management: 'introduction_to_management',
    accounting: 'basics_of_accounting', financial_mgmt: 'financial_management',
    personal_finance: 'basics_of_personal_financial_management',
    financial_statements: 'financial_accounting', costing: 'cost_accounting',
  },
  ict: {
    computer_systems: 'computer_system_fundamentals', networking: 'internet_and_its_applications',
    programming: 'algorithm_and_programming', databases: 'databases',
    security_ethics: 'social_implications', multimedia_web: 'web_application_development',
    data_representation: 'information_processing',
  },
  economics: {
    basic_concepts: 'basic_economic_concepts', demand_supply: 'market_and_price',
    firm_production: 'firms_and_production', market_structure: 'competition_and_market_structure',
    market_failure: 'efficiency_equity_and_the_role_of_government',
    macroeconomics: 'macroeconomic_problems_and_policies',
    trade: 'international_trade_and_finance', market: 'market_and_price',
  },
  history: {
    ww1: 'major_conflicts_quest_for_peace', ww2: 'major_conflicts_quest_for_peace',
    cold_war: 'major_conflicts_quest_for_peace', intl_coop: 'quest_for_cooperation_and_prosperity',
    china_mod: 'modernisation_transformation_of_china',
    japan_mod: 'modernisation_transformation_of_japan',
    hk_mod: 'modernisation_transformation_of_hong_kong',
    seasia: 'modernisation_transformation_of_southeast_asia',
  },
  geography: {
    plate_hazards: 'dynamic_earth', rivers_coasts: 'managing_river_and_coastal_environments',
    weather_climate: 'weather_and_climate', urban: 'building_a_sustainable_city',
    industry: 'changing_industrial_location', food: 'combating_famine',
    rainforest: 'disappearing_green_canopy', climate_change: 'climate_change',
  },
  'english-literature': {
    poetry: 'genres_poetry', drama: 'genres_plays', prose_fiction: 'genres_novels',
  },
  'ethics-religious': { ethical_theories: 'normative_ethics' },
  ths: {
    intro: 'introduction_to_tourism', service: 'customer_relations_and_services',
    destinations: 'destination_geography', accommodation: 'introduction_to_hospitality',
  },
  'health-management': { lifespan: 'personal_development_lifespan' },
  'design-tech': {
    design_process: 'design_and_innovation', cad_cam: 'visualisation_and_cad_modelling',
    materials: 'design_implementation_and_material_processing',
  },
  'visual-arts': { elements_principles: 'visual_elements' },
  pe: {
    anatomy: 'human_body', physiology: 'training_physiology',
    biomechanics: 'movement_analysis', fitness_training: 'fitness_nutrition',
    nutrition_health: 'fitness_nutrition', injuries: 'sports_injuries',
    psychology: 'psychological_skills', sport_society: 'social_aspects',
  },
  'technology-living': {
    nutrition: 'nutrition_diet_and_health', meal_planning: 'food_preparation_technology',
    food_science: 'food_science_technology_extended', fibres: 'textiles_and_clothing_technology',
    fashion: 'fashion_design_basics',
  },
}

/** 將舊 topic slug 解析做 DB topic slug；本身已經係 DB slug 就原樣回。 */
export function resolveTopicAlias(frontendId: string, topic: string | null): string | null {
  if (!topic) return topic
  return TOPIC_ALIASES[frontendId]?.[topic] ?? topic
}
