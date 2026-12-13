// Count-free navigation labels. Published inventory comes exclusively from the live counts API.
//
// 課題 id 同中文／英文名對齊 Supabase 題庫現行課題（2026-12-12 按 DB
// distinct topic + 每課題 topicZh/topicEn 重新生成）。
// 舊 slug 連結兼容見 lib/practice/subjectMap.ts TOPIC_ALIASES。
// 音樂 2026-12-12 同步上線：15 課題標籤對齊 DB（題數以即時 API 為準，未達 100 題嘅課題如實顯示）。
// 倫理 2026-12-13 新增第 15 課題 faiths_in_action（宗教體驗反思練習，校內體驗學習，非公開考試卷別）。
import type { TopicLabel } from './liveInventory'

export const TOPIC_LABELS: Record<string, TopicLabel[]> = {
  "math": [
    {
      "id": "arith_geo_sequences",
      "zh": "等差及等比數列",
      "en": "Arithmetic and Geometric Sequences",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "basic_properties_of_circles",
      "zh": "圓的基本性質",
      "en": "Basic Properties of Circles",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "equations_of_circles",
      "zh": "圓方程",
      "en": "Equations of circles",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "equations_straight_lines",
      "zh": "直線方程",
      "en": "Equations of Straight Lines",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "exp_log_functions",
      "zh": "指數及對數函數",
      "en": "Exponential and Logarithmic Functions",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "functions_graphs",
      "zh": "函數與圖像",
      "en": "Functions and Graphs",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "further_applications",
      "zh": "進一步應用",
      "en": "Further applications",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "inequalities_linear_programming",
      "zh": "不等式與線性規劃",
      "en": "Inequalities and Linear Programming",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "loci",
      "zh": "軌跡",
      "en": "Loci",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "measures_of_dispersion",
      "zh": "離差的量度",
      "en": "Measures of dispersion",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "more_about_probability",
      "zh": "概率",
      "en": "Probability",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "more_about_trigonometry",
      "zh": "三角進階",
      "en": "More about Trigonometry",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "more_equations",
      "zh": "方程進階",
      "en": "More about Equations",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "more_graphs_functions",
      "zh": "函數圖像進階",
      "en": "More about Graphs of Functions",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "more_polynomials",
      "zh": "多項式進階",
      "en": "More about Polynomials",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "permutations_combinations",
      "zh": "排列與組合",
      "en": "Permutations and combinations",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "quadratic_equations",
      "zh": "二次方程",
      "en": "Quadratic Equations",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "uses_and_abuses_of_statistics",
      "zh": "統計的運用與誤用",
      "en": "Uses and abuses of statistics",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "variations",
      "zh": "變分法",
      "en": "Variations",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "m2": [
    {
      "id": "m2_applications_of_definite_integration",
      "zh": "定積分應用",
      "en": "Applications of Definite Integration",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m2_applications_of_differentiation",
      "zh": "微分的應用",
      "en": "Applications of differentiation",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m2_applications_of_vectors",
      "zh": "向量應用",
      "en": "Applications of vectors",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m2_binomial_theorem",
      "zh": "二項定理",
      "en": "The binomial theorem",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m2_definite_integration",
      "zh": "定積分",
      "en": "Definite Integration",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m2_determinants",
      "zh": "行列式",
      "en": "Determinants",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m2_differentiation",
      "zh": "微分",
      "en": "Differentiation",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m2_indefinite_integration",
      "zh": "不定積分",
      "en": "Indefinite integration",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m2_inquiry_and_investigation",
      "zh": "探究與研究",
      "en": "Inquiry and investigation",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m2_introduction_to_e",
      "zh": "e 的引入",
      "en": "Introduction to e",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m2_introduction_to_vectors",
      "zh": "向量導論",
      "en": "Introduction to vectors",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m2_limits",
      "zh": "極限",
      "en": "Limits",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m2_mathematical_induction",
      "zh": "數學歸納法",
      "en": "Mathematical induction",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m2_matrices",
      "zh": "矩陣",
      "en": "Matrices",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m2_more_trigonometric_functions",
      "zh": "更多三角函數",
      "en": "More about trigonometric functions",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m2_odd_and_even_functions",
      "zh": "奇函數與偶函數",
      "en": "Odd and even functions",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m2_scalar_product_and_vector_product",
      "zh": "數量積與向量積",
      "en": "Scalar product and vector product",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m2_systems_of_linear_equations",
      "zh": "線性方程組",
      "en": "Systems of linear equations",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "m1": [
    {
      "id": "m1_applications_of_binomial_and_poisson_distributions",
      "zh": "二項分布與泊松分布的應用",
      "en": "Applications of the Binomial and Poisson Distributions",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m1_applications_of_differentiation",
      "zh": "微分應用",
      "en": "Applications of Differentiation",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m1_applications_of_the_normal_distribution",
      "zh": "正態分佈的應用",
      "en": "Applications of the Normal Distribution",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m1_approximation_of_definite_integrals_using_the_trapezoidal_rule",
      "zh": "梯形法則近似定積分",
      "en": "Approximation of Definite Integrals Using the Trapezoidal Rule",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m1_binomial_distribution",
      "zh": "二項分布",
      "en": "The Binomial Distribution",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m1_binomial_expansion",
      "zh": "二項展開",
      "en": "Binomial Expansion",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m1_conditional_probability_and_bayes_theorem",
      "zh": "條件概率與貝葉斯定理",
      "en": "Conditional Probability and Bayes' Theorem",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m1_confidence_interval",
      "zh": "母體平均數的置信區間",
      "en": "Confidence Interval for a Population Mean",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m1_definite_integration",
      "zh": "定積分",
      "en": "Definite Integration",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m1_derivative_of_a_function",
      "zh": "導數",
      "en": "Derivative of a Function",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m1_differentiation_of_a_function",
      "zh": "微分法",
      "en": "Differentiation of a Function",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m1_exponential_and_logarithmic_functions",
      "zh": "指數及對數函數",
      "en": "Exponential and Logarithmic Functions",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m1_inquiry_and_investigation",
      "zh": "探究與調查",
      "en": "Inquiry and Investigation",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m1_normal_distribution_definition_and_properties",
      "zh": "正態分佈的定義與性質",
      "en": "Normal Distribution: Definition and Properties",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m1_poisson_distribution",
      "zh": "泊松分布",
      "en": "Poisson Distribution",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m1_probability",
      "zh": "概率分布、期望值與方差",
      "en": "Probability Distribution, Expectation and Variance",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m1_sampling_distribution",
      "zh": "抽樣分佈與點估計",
      "en": "Sampling Distribution and Point Estimates",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m1_second_derivative",
      "zh": "二階導數",
      "en": "Second Derivative",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "m1_standardisation_of_a_normal_variable_and_use_of_normal_table",
      "zh": "正態變量的標準化與標準正態表的使用",
      "en": "Standardisation of a Normal Variable and Use of the Standard Normal Table",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "physics": [
    {
      "id": "astronomy_space_science",
      "zh": "天文學與太空科學",
      "en": "Astronomy and Space Science",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "atomic_world",
      "zh": "原子世界",
      "en": "Atomic World",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "electricity_magnetism",
      "zh": "電與磁",
      "en": "Electricity and Magnetism",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "energy_and_use_of_energy",
      "zh": "能源與能源的使用",
      "en": "Energy and Use of Energy",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "force_motion",
      "zh": "力與運動",
      "en": "Force and Motion",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "heat_gases",
      "zh": "熱與氣體",
      "en": "Heat and Gases",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "mechanics",
      "zh": "Mechanics",
      "en": "Mechanics",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "medical_physics",
      "zh": "醫學物理",
      "en": "Medical Physics",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "radioactivity_nuclear_energy",
      "zh": "放射性與核能",
      "en": "Radioactivity and Nuclear Energy",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "wave_motion",
      "zh": "波動",
      "en": "Wave Motion",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "chemistry": [
    {
      "id": "acids_bases",
      "zh": "酸與鹼",
      "en": "Acids and Bases",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "analytical_chemistry",
      "zh": "分析化學",
      "en": "Analytical Chemistry",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "chemical_equilibrium",
      "zh": "化學平衡",
      "en": "Chemical Equilibrium",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "chemical_reactions_and_energy",
      "zh": "化學反應與能量",
      "en": "Chemical Reactions and Energy",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "chemistry_of_carbon_compounds",
      "zh": "碳化合物的化學",
      "en": "Chemistry of Carbon Compounds",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "fossil_fuels_carbon_compounds",
      "zh": "化石燃料及碳化合物",
      "en": "Fossil Fuels and Carbon Compounds",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "industrial_chemistry",
      "zh": "工業化學",
      "en": "Industrial Chemistry",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "materials_chemistry",
      "zh": "材料化學",
      "en": "Materials Chemistry",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "metals",
      "zh": "金屬",
      "en": "Metals",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "microscopic_world_1",
      "zh": "微觀世界 I",
      "en": "Microscopic World I",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "microscopic_world_2",
      "zh": "微觀世界 II",
      "en": "Microscopic World II",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "patterns_in_the_chemical_world",
      "zh": "化學世界的規律",
      "en": "Patterns in the Chemical World",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "planet_earth",
      "zh": "地球",
      "en": "Planet Earth",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "rate_of_reaction",
      "zh": "反應速率",
      "en": "Rate of Reaction",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "redox_reactions_chemical_cells_electrolysis",
      "zh": "氧化還原反應、化學電池及電解",
      "en": "Redox Reactions, Chemical Cells and Electrolysis",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "biology": [
    {
      "id": "applied_ecology",
      "zh": "應用生態學",
      "en": "Applied Ecology",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "biotechnology",
      "zh": "生物科技",
      "en": "Biotechnology",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "cells_and_molecules_of_life",
      "zh": "細胞與生命分子",
      "en": "Cells and Molecules of Life",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "genetics_and_evolution",
      "zh": "遺傳與演化",
      "en": "Genetics and Evolution",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "health_and_diseases",
      "zh": "健康與疾病",
      "en": "Health and Diseases",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "human_physiology_regulation_and_control",
      "zh": "人體生理：調節與控制",
      "en": "Human Physiology: Regulation and Control",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "microorganisms_and_humans",
      "zh": "微生物與人類",
      "en": "Microorganisms and Humans",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "organisms_and_environment",
      "zh": "生物體與環境",
      "en": "Organisms and Environment",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "english": [
    {
      "id": "p1_inference",
      "zh": "Reading · Inference & Implication",
      "en": "Reading · Inference & Implication",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "p1_reading_parta",
      "zh": "Reading · Part A",
      "en": "Reading · Part A",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "p1_reading_partb",
      "zh": "Reading · Part B1",
      "en": "Reading · Part B1",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "p2_writing_parta",
      "zh": "寫作 · Part A 短篇引導寫作",
      "en": "寫作 · Part A 短篇引導寫作",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "p2_writing_partb",
      "zh": "寫作 · Part B 長篇開放寫作",
      "en": "寫作 · Part B 長篇開放寫作",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "chinese": [
    {
      "id": "p2_writing_essay",
      "zh": "寫作 · 命題寫作",
      "en": "寫作 · 命題寫作",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "p2_writing_practical",
      "zh": "實用寫作",
      "en": "實用寫作",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "reading_classical",
      "zh": "卷一甲部 · 文言指定篇章（12篇）",
      "en": "卷一甲部 · 文言指定篇章（12篇）",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "reading_unseen",
      "zh": "閱讀 · 課外篇章",
      "en": "閱讀 · 課外篇章",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "bafs": [
    {
      "id": "basics_of_accounting",
      "zh": "基礎會計",
      "en": "Basics of Accounting",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "basics_of_management",
      "zh": "基礎管理",
      "en": "Basics of Management",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "basics_of_personal_financial_management",
      "zh": "基礎個人理財",
      "en": "Basics of Personal Financial Management",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "business_environment",
      "zh": "營商環境",
      "en": "Business Environment",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "cost_accounting",
      "zh": "成本會計",
      "en": "Cost Accounting",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "financial_accounting",
      "zh": "財務會計",
      "en": "Financial Accounting",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "financial_management",
      "zh": "財務管理",
      "en": "Financial Management",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "human_resources_management",
      "zh": "人力資源管理",
      "en": "Human Resources Management",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "introduction_to_management",
      "zh": "管理導論",
      "en": "Introduction to Management",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "marketing_management",
      "zh": "市場營銷管理",
      "en": "Marketing Management",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "ict": [
    {
      "id": "algorithm_and_programming",
      "zh": "選修 2C 算法與程式編寫",
      "en": "Elective 2C Algorithm and Programming",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "computational_thinking_and_programming",
      "zh": "計算思維與程式編寫",
      "en": "Computational Thinking and Programming",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "computer_system_fundamentals",
      "zh": "電腦系統基礎",
      "en": "Computer System Fundamentals",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "databases",
      "zh": "選修 2A 數據庫",
      "en": "Elective 2A Databases",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "information_processing",
      "zh": "資訊處理",
      "en": "Information Processing",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "internet_and_its_applications",
      "zh": "互聯網及其應用",
      "en": "Internet and its Applications",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "social_implications",
      "zh": "資訊及通訊科技對社會的影響",
      "en": "Social Implications",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "technological_innovations",
      "zh": "科技創新",
      "en": "Technological Innovations",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "web_application_development",
      "zh": "選修 2B 網頁應用開發",
      "en": "Elective 2B Web Application Development",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "economics": [
    {
      "id": "basic_economic_concepts",
      "zh": "基本經濟概念",
      "en": "Basic Economic Concepts",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "competition_and_market_structure",
      "zh": "競爭與市場結構",
      "en": "Competition and Market Structure",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "efficiency_equity_and_the_role_of_government",
      "zh": "效率、公平與政府角色",
      "en": "Efficiency, Equity and the Role of Government",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "extension_of_trade_theory_economic_growth_and_development",
      "zh": "貿易理論的延伸、經濟增長與發展",
      "en": "Extension of Trade Theory, Economic Growth and Development",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "firms_and_production",
      "zh": "企業與生產",
      "en": "Firms and Production",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "international_trade_and_finance",
      "zh": "國際貿易與金融",
      "en": "International Trade and Finance",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "macroeconomic_problems_and_policies",
      "zh": "宏觀經濟問題與政策",
      "en": "Macroeconomic Problems and Policies",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "market_and_price",
      "zh": "市場與價格",
      "en": "Market and Price",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "measurement_of_economic_performance",
      "zh": "經濟表現量度",
      "en": "Measurement of Economic Performance",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "money_and_banking",
      "zh": "貨幣與銀行",
      "en": "Money and Banking",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "monopoly_pricing_anticompetitive_behaviours_competition_policy",
      "zh": "壟斷定價、反競爭行為與競爭政策",
      "en": "Monopoly Pricing, Anti-competitive Behaviours and Competition Policy",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "national_income_determination_and_price_level",
      "zh": "國民收入決定與物價水平",
      "en": "National Income Determination and Price Level",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "csd": [
    {
      "id": "cs_theme1",
      "zh": "公民與社會發展 · 主題一「一國兩制」下的香港",
      "en": "Citizenship and Social Development · Theme 1: Hong Kong under 'One Country, Two Systems'",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "cs_theme2",
      "zh": "公民與社會發展 · 主題二「改革開放以來的國家」",
      "en": "Citizenship and Social Development · Theme 2: Our Country since Reform and Opening-up",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "cs_theme3",
      "zh": "公民與社會發展 · 主題三「當代世界的互聯依存」",
      "en": "Citizenship and Social Development · Theme 3: Interconnectedness and Interdependence of the Contemporary World",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "chinese-history": [
    {
      "id": "compulsory_part_a_ancient_to_mid_19c",
      "zh": "上古至十九世紀中葉",
      "en": "上古至十九世紀中葉",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "compulsory_part_b_mid_19c_to_late_20c",
      "zh": "必修乙部：十九世紀中葉至二十世紀末",
      "en": "必修乙部：十九世紀中葉至二十世紀末",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "elective_unit1_traditional_culture",
      "zh": "二十世紀中國傳統文化的發展——承傳與轉變",
      "en": "二十世紀中國傳統文化的發展——承傳與轉變",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "elective_unit2_region_resources",
      "zh": "選修單元二：地域與資源運用",
      "en": "選修單元二：地域與資源運用",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "elective_unit3_intellectuals",
      "zh": "時代與知識份子",
      "en": "時代與知識份子",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "elective_unit4_institutions_politics",
      "zh": "選修單元四：制度與政治演變",
      "en": "選修單元四：制度與政治演變",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "elective_unit5_religion_culture",
      "zh": "宗教傳播與文化交流",
      "en": "宗教傳播與文化交流",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "elective_unit6_women_status",
      "zh": "女性社會地位——傳統與變遷",
      "en": "女性社會地位——傳統與變遷",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "history": [
    {
      "id": "hist_source",
      "zh": "史料判讀",
      "en": "Source Interpretation",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "introduction_making_of_modern_world",
      "zh": "導論：現代世界的形成",
      "en": "Introduction: The Making of the Modern World",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "major_conflicts_quest_for_peace",
      "zh": "重大衝突與和平嘗試",
      "en": "Major Conflicts and the Quest for Peace",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "modernisation_transformation_of_china",
      "zh": "主題甲：中國的現代化與轉變",
      "en": "Theme A: Modernisation and Transformation of China",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "modernisation_transformation_of_hong_kong",
      "zh": "主題甲：香港的現代化與轉變",
      "en": "Theme A: Modernisation and Transformation of Hong Kong",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "modernisation_transformation_of_japan",
      "zh": "日本的現代化與轉變",
      "en": "Modernisation and Transformation of Japan",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "modernisation_transformation_of_southeast_asia",
      "zh": "主題甲：東南亞的現代化與轉變",
      "en": "Theme A: Modernisation and Transformation of Southeast Asia",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "quest_for_cooperation_and_prosperity",
      "zh": "主題乙：追求合作與繁榮",
      "en": "Theme B: The Quest for Cooperation and Prosperity",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "geography": [
    {
      "id": "building_a_sustainable_city",
      "zh": "建設可持續城市——環境保育與城市發展是否互不相容？",
      "en": "Building a Sustainable City — Are environmental conservation and urban development mutually exclusive?",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "changing_industrial_location",
      "zh": "工業區位的轉變——如何及為何隨空間與時間改變",
      "en": "Changing Industrial Location — How and why does it change over space and time?",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "climate_change",
      "zh": "氣候變化——長期波動還是不可逆轉的趨勢？",
      "en": "Climate Change — Long-term fluctuation or irreversible trend?",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "combating_famine",
      "zh": "對抗饑荒——科技是否解決糧食短缺的萬靈丹？",
      "en": "Combating Famine — Is technology a panacea for food shortage?",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "disappearing_green_canopy",
      "zh": "消失中的綠色樹冠——雨林地區大規模砍伐的代價應由誰承擔？",
      "en": "Disappearing Green Canopy — Who should pay for the massive deforestation in rainforest regions?",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "dynamic_earth",
      "zh": "動態的地球：香港的形成",
      "en": "Dynamic Earth — The building of Hong Kong",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "managing_river_and_coastal_environments",
      "zh": "管理河流與海岸環境——持續的挑戰",
      "en": "Managing River and Coastal Environments — A continuing challenge",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "opportunities_and_risks",
      "zh": "機會與風險——居於災害易發地區是否理性？",
      "en": "Opportunities and Risks — Is it rational to live in hazard-prone areas?",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "regional_study_of_zhujiang_delta",
      "zh": "珠江三角洲區域研習",
      "en": "Regional Study of Zhujiang (Pearl River) Delta",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "transport_development_planning_management",
      "zh": "運輸發展、規劃與管理",
      "en": "Transport Development, Planning and Management",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "weather_and_climate",
      "zh": "天氣與氣候",
      "en": "Weather and Climate",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "chinese-literature": [
    {
      "id": "paper1_creative_writing",
      "zh": "卷一文學創作",
      "en": "卷一文學創作",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_cuo_wu",
      "zh": "指定作品《錯誤》",
      "en": "指定作品《錯誤》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_deng_gao",
      "zh": "指定作品《登高》",
      "en": "指定作品《登高》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_duan_ge_xing",
      "zh": "指定作品《短歌行》",
      "en": "指定作品《短歌行》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_fa_chang",
      "zh": "指定作品《法場》",
      "en": "指定作品《法場》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_guiqulai_ci",
      "zh": "指定作品《歸去來辭（並序）》",
      "en": "指定作品《歸去來辭（並序）》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_hongmen_hui",
      "zh": "指定作品《史記・鴻門會》",
      "en": "指定作品《史記・鴻門會》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_jiang_jin_jiu",
      "zh": "指定作品《將進酒》",
      "en": "指定作品《將進酒》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_jianjia",
      "zh": "指定作品《秦風・蒹葭》",
      "en": "指定作品《秦風・蒹葭》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_jie_wai_sun_jia_mu",
      "zh": "指定作品《接外孫賈母惜孤女》",
      "en": "指定作品《接外孫賈母惜孤女》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_jin_xue_jie",
      "zh": "指定作品《進學解》（2027考期）",
      "en": "指定作品《進學解》（2027考期）",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_nan_xiang_zi",
      "zh": "指定作品《南鄉子（何處望神州）》",
      "en": "指定作品《南鄉子（何處望神州）》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_paoding_jieniu",
      "zh": "指定作品《莊子・庖丁解牛》",
      "en": "指定作品《莊子・庖丁解牛》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_qi_tian_le",
      "zh": "指定作品《齊天樂（綠蕪凋盡臺城路）》",
      "en": "指定作品《齊天樂（綠蕪凋盡臺城路）》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_qian_chibi_fu",
      "zh": "指定作品《前赤壁賦》",
      "en": "指定作品《前赤壁賦》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_qihuan_jinwen",
      "zh": "指定作品《孟子・齊桓晉文之事章》（節選）",
      "en": "指定作品《孟子・齊桓晉文之事章》（節選）",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_que_lian",
      "zh": "指定作品《卻奩》（2027考期）",
      "en": "指定作品《卻奩》（2027考期）",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_ri_chu",
      "zh": "指定作品《日出》",
      "en": "指定作品《日出》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_shejiang",
      "zh": "指定作品《九章・涉江》",
      "en": "指定作品《九章・涉江》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_shu",
      "zh": "指定作品《書》",
      "en": "指定作品《書》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_si_shui",
      "zh": "指定作品《死水》",
      "en": "指定作品《死水》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_suqin_yuezong",
      "zh": "指定作品《戰國策・蘇秦約縱》",
      "en": "指定作品《戰國策・蘇秦約縱》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_wan",
      "zh": "指定作品《碗》",
      "en": "指定作品《碗》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_wo_de_si_ge_jia_xiang_di",
      "zh": "指定作品《我的四個假想敵》",
      "en": "指定作品《我的四個假想敵》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_xi_hu_qi_yue_ban",
      "zh": "指定作品《西湖七月半》（2027考期）",
      "en": "指定作品《西湖七月半》（2027考期）",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_yao",
      "zh": "指定作品《藥》",
      "en": "指定作品《藥》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_ye_xing_chuan_qiu_si",
      "zh": "指定作品《雙調・夜行船 秋思》",
      "en": "指定作品《雙調・夜行船 秋思》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_zhan_cheng_nan",
      "zh": "指定作品《戰城南》",
      "en": "指定作品《戰城南》",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_work_zuiweng_ting_ji",
      "zh": "指定作品《醉翁亭記》",
      "en": "指定作品《醉翁亭記》",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "english-literature": [
    {
      "id": "genres_films",
      "zh": "文類 · 電影",
      "en": "文類 · 電影",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "genres_novels",
      "zh": "文類 · 小說",
      "en": "文類 · 小說",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "genres_plays",
      "zh": "文類 · 劇作",
      "en": "文類 · 劇作",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "genres_poetry",
      "zh": "文類 · 詩歌",
      "en": "文類 · 詩歌",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "genres_short_stories",
      "zh": "文類 · 短篇小說",
      "en": "文類 · 短篇小說",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_films_chinatown",
      "zh": "2027 set film: Chinatown (1974)",
      "en": "2027 set film: Chinatown (1974)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_films_life_of_pi",
      "zh": "2027 set film: Life of Pi (2012)",
      "en": "2027 set film: Life of Pi (2012)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_films_the_painted_veil",
      "zh": "2027 set films: The Painted Veil (2006), John Curran",
      "en": "2027 set films: The Painted Veil (2006), John Curran",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_films_the_remains_of_the_day",
      "zh": "2027 set films: The Remains of the Day (1993), James Ivory",
      "en": "2027 set films: The Remains of the Day (1993), James Ivory",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_films_vertigo",
      "zh": "2027 set films: Vertigo (1958)",
      "en": "2027 set films: Vertigo (1958)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_novels_brodie",
      "zh": "指定文本 · 小說 · The Prime of Miss Jean Brodie",
      "en": "指定文本 · 小說 · The Prime of Miss Jean Brodie",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_novels_rebecca",
      "zh": "指定文本 · 小說 · Rebecca",
      "en": "指定文本 · 小說 · Rebecca",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_plays_merchant_of_venice",
      "zh": "指定文本 · 戲劇 · The Merchant of Venice",
      "en": "指定文本 · 戲劇 · The Merchant of Venice",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_plays_top_girls",
      "zh": "指定文本 · 戲劇 · Top Girls",
      "en": "指定文本 · 戲劇 · Top Girls",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_poetry_buffalo_bills",
      "zh": "Set poetry (Buffalo Bill's)",
      "en": "Set poetry (Buffalo Bill's)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_poetry_crow_and_the_birds",
      "zh": "Set poetry (Crow and the Birds)",
      "en": "Set poetry (Crow and the Birds)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_poetry_full_moon_and_little_frieda",
      "zh": "Set poetry (Full Moon and Little Frieda)",
      "en": "Set poetry (Full Moon and Little Frieda)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_poetry_head_of_english",
      "zh": "2027 set poetry: Duffy, first prescribed poem",
      "en": "2027 set poetry: Duffy, first prescribed poem",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_poetry_in_mrs_tilschers_class",
      "zh": "2027 set poetry: Duffy, third prescribed poem",
      "en": "2027 set poetry: Duffy, third prescribed poem",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_poetry_it_doesnt_matter",
      "zh": "2027 set poetry: Dharker, third prescribed poem",
      "en": "2027 set poetry: Dharker, third prescribed poem",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_poetry_like_rain_it_sounded_till_it_curved",
      "zh": "Set poetry (Like Rain it sounded till it curved)",
      "en": "Set poetry (Like Rain it sounded till it curved)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_poetry_maggie_and_milly_and_molly_and_may",
      "zh": "Set poetry (maggie and milly and molly and may)",
      "en": "Set poetry (maggie and milly and molly and may)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_poetry_nobody_loses_all_the_time",
      "zh": "Set poetry (nobody loses all the time)",
      "en": "Set poetry (nobody loses all the time)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_poetry_number_106",
      "zh": "Set poetry (Number 106)",
      "en": "Set poetry (Number 106)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_poetry_recognition",
      "zh": "Set poetry (Recognition)",
      "en": "Set poetry (Recognition)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_poetry_speech_balloon",
      "zh": "Set poetry (Speech balloon)",
      "en": "Set poetry (Speech balloon)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_poetry_there_came_a_wind_like_a_bugle",
      "zh": "Set poetry (There came a Wind like a Bugle)",
      "en": "Set poetry (There came a Wind like a Bugle)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_poetry_theres_a_certain_slant_of_light",
      "zh": "Set poetry (There's a certain Slant of light)",
      "en": "Set poetry (There's a certain Slant of light)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_poetry_thrushes",
      "zh": "Set poetry (Thrushes)",
      "en": "Set poetry (Thrushes)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_short_stories_a_family_supper",
      "zh": "Set short story (A Family Supper)",
      "en": "Set short story (A Family Supper)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_short_stories_i_can_speak",
      "zh": "Set short story (I Can Speak!™)",
      "en": "Set short story (I Can Speak!™)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_short_stories_parsons_pleasure",
      "zh": "指定文本 · 短篇小說 · Parson's Pleasure",
      "en": "指定文本 · 短篇小說 · Parson's Pleasure",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_short_stories_sweetness",
      "zh": "Set short story (Sweetness)",
      "en": "Set short story (Sweetness)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_short_stories_thank_you_mam",
      "zh": "Set short story (Thank You, M'am)",
      "en": "Set short story (Thank You, M'am)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_short_stories_the_daemon_lover",
      "zh": "指定文本 · 短篇小說 · The Daemon Lover",
      "en": "指定文本 · 短篇小說 · The Daemon Lover",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_short_stories_the_paper_menagerie",
      "zh": "指定文本 · 短篇小說 · The Paper Menagerie",
      "en": "指定文本 · 短篇小說 · The Paper Menagerie",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "set_texts_short_stories_the_story_of_an_hour",
      "zh": "指定文本 · 短篇小說 · The Story of an Hour",
      "en": "指定文本 · 短篇小說 · The Story of an Hour",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "strands_appreciation_and_response",
      "zh": "Appreciation and Response strand: critical interpretation, informed personal response, intertextual and social connections, comparison, allusion tracing, cross-media links and creative expression",
      "en": "Appreciation and Response strand: critical interpretation, informed personal response, intertextual and social connections, comparison, allusion tracing, cross-media links and creative expression",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "strands_knowledge_of_literary_forms_and_conventions",
      "zh": "Knowledge of Literary Forms and Conventions",
      "en": "Knowledge of Literary Forms and Conventions",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "strands_language_enhancement",
      "zh": "2027 strands: Language Enhancement (C&A Guide 2023)",
      "en": "2027 strands: Language Enhancement (C&A Guide 2023)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "teaching_units_drama",
      "zh": "Teaching Units: Drama",
      "en": "Teaching Units: Drama",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "teaching_units_film",
      "zh": "Teaching Units: Film",
      "en": "Teaching Units: Film",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "teaching_units_literary_appreciation",
      "zh": "Teaching Units: Literary Appreciation",
      "en": "Teaching Units: Literary Appreciation",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "teaching_units_poetry",
      "zh": "Teaching Units: Poetry",
      "en": "Teaching Units: Poetry",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "teaching_units_prose_fiction",
      "zh": "2027 teaching unit: Prose Fiction",
      "en": "2027 teaching unit: Prose Fiction",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "teaching_units_schools_of_literary_criticism",
      "zh": "Teaching Units: Schools of Literary Criticism",
      "en": "Teaching Units: Schools of Literary Criticism",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "ethics-religious": [
    {
      "id": "buddhism_doctrine",
      "zh": "佛教教義",
      "en": "Basic Buddhist Doctrines",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "buddhism_history",
      "zh": "佛教歷史",
      "en": "History of Buddhism",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "buddhism_practice",
      "zh": "佛法實踐",
      "en": "Buddhist Practices",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "christianity_continuation",
      "zh": "選修部分一宗教傳統模組二基督宗教單元三：耶穌職事的延續",
      "en": "Elective Part I Religious Traditions Module 2 Christianity Unit 3: The Continuation of Jesus' Ministry",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "christianity_doctrine",
      "zh": "選修部分一宗教傳統模組二基督宗教單元二：基督宗教起源——耶穌基督",
      "en": "Elective Part I Religious Traditions Module 2 Christianity Unit 2: The Origin of Christianity - Jesus Christ",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "christianity_history_development",
      "zh": "選修部分一宗教傳統模組二基督宗教單元一：背景",
      "en": "Elective Part I Religious Traditions Module 2 Christianity Unit 1: Background",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "faiths_in_action",
      "zh": "宗教體驗：服務與禮儀反思",
      "en": "Faiths in Action: Reflecting on Service and Religious Practices",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "normative_ethics",
      "zh": "規範倫理學",
      "en": "Normative Ethics",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "personal_social_bioethics",
      "zh": "個人及社會問題單元四：生命倫理",
      "en": "Personal and Social Issues Unit 4: Bioethics",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "personal_social_business_economic_ethics",
      "zh": "個人及社會問題單元六：商業及經濟倫理",
      "en": "Personal and Social Issues Unit 6: Business and Economic Ethics",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "personal_social_environmental_ethics",
      "zh": "個人及社會問題單元五：環境倫理",
      "en": "Personal and Social Issues Unit 5: Environmental Ethics",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "personal_social_human_rights",
      "zh": "個人及社會問題單元一：人權",
      "en": "Personal and Social Issues Unit 1: Human Rights",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "personal_social_life_and_death",
      "zh": "個人及社會問題單元二：生與死",
      "en": "Personal and Social Issues Unit 2: Life and Death",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "personal_social_media_ethics",
      "zh": "個人及社會問題單元七：傳媒倫理",
      "en": "Personal and Social Issues Unit 7: Media Ethics",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "personal_social_sex_partnership_family",
      "zh": "個人及社會問題單元三：性・伴侶與家庭",
      "en": "Personal and Social Issues Unit 3: Sex, Companionship and Family",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "ths": [
    {
      "id": "customer_relations_and_services",
      "zh": "客務關係及服務",
      "en": "Customer Relations and Services",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "destination_geography",
      "zh": "地理名勝",
      "en": "Destination Geography",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "hospitality_marketing",
      "zh": "款待業市場學",
      "en": "Hospitality Marketing",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "introduction_to_hospitality",
      "zh": "款待導論",
      "en": "Introduction to Hospitality",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "introduction_to_tourism",
      "zh": "旅遊業導論",
      "en": "Introduction to Tourism",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "mice",
      "zh": "會議、獎勵、商務、展覽",
      "en": "Meetings, Incentives, Conferences and Exhibitions (MICE)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "theme_parks_and_attractions",
      "zh": "主題公園及景點",
      "en": "Theme Parks and Attractions",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "trends_and_issues",
      "zh": "趨勢及議題",
      "en": "Trends and Issues",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "health-management": [
    {
      "id": "community_and_social_care_services_extension",
      "zh": "社群與社會關懷服務延伸學習",
      "en": "Extended Study on Community and Social Care Services",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "current_issues_of_health_and_social_care",
      "zh": "健康與社會關懷時事議題",
      "en": "Current Issues of Health and Social Care",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "health_promotion_care_in_action",
      "zh": "身體力行：健康推廣、保健與社會關懷",
      "en": "Health Promotion and Maintenance and Social Care in Action",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "health_promotion_health_maintenance_services_extension",
      "zh": "健康推廣與健康護理／保健服務延伸學習",
      "en": "Extended Study on Health Promotion and Health Maintenance Services",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "local_global_health_social_care_contexts",
      "zh": "本地與全球的健康與社會關懷情境",
      "en": "Local and global contexts of health and social care",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "personal_development_lifespan",
      "zh": "人生不同階段的個人發展、社會關懷及健康",
      "en": "Personal development, social care and health at different stages of life",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "promoting_maintaining_community_health_social_care",
      "zh": "推廣及維持社區內的健康與社會關懷",
      "en": "Promoting and maintaining health and social care in the community",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "responding_to_health_social_care_needs",
      "zh": "回應健康與社會關懷範疇的需要",
      "en": "Responding to needs in health and social care",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "design-tech": [
    {
      "id": "automation",
      "zh": "自動化",
      "en": "Automation",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "creative_digital_media",
      "zh": "創意數碼媒體",
      "en": "Creative Digital Media",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "design_and_innovation",
      "zh": "設計與創新",
      "en": "Design and Innovation",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "design_implementation_and_material_processing",
      "zh": "設計實踐及材料處理",
      "en": "Design Implementation and Material Processing",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "electronics",
      "zh": "電子學",
      "en": "Electronics",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "technological_principles",
      "zh": "科技原理",
      "en": "Technological Principles",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "value_and_impact",
      "zh": "價值與影響",
      "en": "Value and Impact",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "visualisation_and_cad_modelling",
      "zh": "視覺化及CAD建模",
      "en": "Visualisation and CAD Modelling",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "visual-arts": [
    {
      "id": "ceramics_appreciation",
      "zh": "陶藝評賞",
      "en": "Ceramics Appreciation",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "digital_art_appreciation",
      "zh": "數碼藝術評賞",
      "en": "Digital Art Appreciation",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "painting_appreciation",
      "zh": "繪畫評賞",
      "en": "Painting Appreciation",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "photography_appreciation",
      "zh": "攝影評賞",
      "en": "Photography Appreciation",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "principles_of_organisation",
      "zh": "組織原理",
      "en": "Principles of Organisation",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "printmaking_appreciation",
      "zh": "版畫評賞",
      "en": "Printmaking Appreciation",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "sculpture_appreciation",
      "zh": "雕塑評賞",
      "en": "Sculpture Appreciation",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "visual_elements",
      "zh": "視覺元素",
      "en": "Visual Elements",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "music": [
    {
      "id": "western_concerto",
      "zh": "西方協奏曲",
      "en": "Western Concerto",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "oratorio",
      "zh": "神曲（巴羅克至浪漫）",
      "en": "Oratorio (Baroque to Romantic)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "string_quartet",
      "zh": "古典弦樂四重奏",
      "en": "Classical String Quartet",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "italian_opera",
      "zh": "意大利歌劇",
      "en": "Italian Opera",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "piano_character_pieces",
      "zh": "浪漫鋼琴風格小品",
      "en": "Romantic Piano Character Pieces",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "german_art_song",
      "zh": "德國藝術歌曲",
      "en": "German Art Song",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "programme_symphony_tone_poem",
      "zh": "標題交響曲及交響詩",
      "en": "Programme Symphony and Tone Poem",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "twentieth_century_styles",
      "zh": "二十世紀風格",
      "en": "Twentieth-Century Styles",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "chinese_traditional_solo",
      "zh": "中國傳統器樂獨奏",
      "en": "Chinese Traditional Solo",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "chinese_traditional_ensemble",
      "zh": "中國傳統器樂合奏",
      "en": "Chinese Traditional Ensemble",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "chinese_modern_solo",
      "zh": "中國現代器樂獨奏",
      "en": "Chinese Modern Solo",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "chinese_modern_orchestra",
      "zh": "中國現代管弦樂",
      "en": "Chinese Modern Orchestra",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "cantonese_opera_music",
      "zh": "粵劇音樂",
      "en": "Cantonese Opera Music",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "popular_music",
      "zh": "流行音樂",
      "en": "Popular Music",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "setwork_messiah",
      "zh": "指定曲目：韓德爾《彌賽亞》HWV 56 第一部第三節（2027–2028）",
      "en": "Set work: Handel's Messiah HWV 56, Scene 3 of Part I (2027–2028)",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "pe": [
    {
      "id": "fitness_nutrition",
      "zh": "體適能和營養",
      "en": "Fitness and Nutrition",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "history_development",
      "zh": "體育、運動、康樂、消閒與豐盛人生：歷史和發展",
      "en": "Physical Education, Sport, Recreation, Leisure and a Flourishing Life: History and Development",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "human_body",
      "zh": "人體",
      "en": "Human Body",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "movement_analysis",
      "zh": "動作分析",
      "en": "Movement Analysis",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "psychological_skills",
      "zh": "體育、運動及康樂相關心理技能",
      "en": "Psychological Skills for PE, Sport and Recreation",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "social_aspects",
      "zh": "體育、運動及康樂的社會影響",
      "en": "Social Aspects of PE, Sport and Recreation",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "sport_recreation_management",
      "zh": "運動和康樂活動管理",
      "en": "Sport and Recreation Management",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "sports_injuries",
      "zh": "運動創傷、處理與預防方法",
      "en": "Sports Injuries, Treatment and Prevention",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "training_physiology",
      "zh": "運動與訓練的生理學基礎",
      "en": "Physiological Basis of Exercise and Training",
      "framework": "",
      "frameworkEn": ""
    }
  ],
  "technology-living": [
    {
      "id": "apparel_industry",
      "zh": "成衣工業",
      "en": "Apparel Industry",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "consumer_behaviour_clothing",
      "zh": "消費者選擇服裝的行為及涵義",
      "en": "Consumer Behaviour in Clothing Choice",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "consumer_behaviour_food",
      "zh": "消費者選擇食物的行為及涵義",
      "en": "Consumer Behaviour in Food Choices and Implications",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "culture_and_fashion_design",
      "zh": "文化與時裝設計",
      "en": "Culture and Fashion Design",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "family_dimension_clothing",
      "zh": "家庭部分（服裝角度）",
      "en": "Family Dimension (Clothing Strand)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "family_dimension_food",
      "zh": "家庭部分（食品角度）",
      "en": "Family Dimension (Food Strand)",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "fashion_design_basics",
      "zh": "基本時裝設計",
      "en": "Fashion Design Basics",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "food_culture",
      "zh": "飲食文化",
      "en": "Food Culture",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "food_preparation_technology",
      "zh": "食品製作科技",
      "en": "Food Preparation Technology",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "food_product_development",
      "zh": "食品研究與開發",
      "en": "Food Product Development",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "food_science_technology_extended",
      "zh": "食物科學與科技延伸學習",
      "en": "Food Science and Technology Extended Study",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "nutrition_diet_and_health",
      "zh": "營養、飲食與健康的關注",
      "en": "Nutrition, Diet and Health Concerns",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "textiles_and_clothing_technology",
      "zh": "紡織及成衣科技",
      "en": "Textiles and Clothing Technology",
      "framework": "",
      "frameworkEn": ""
    },
    {
      "id": "textiles_and_textile_technology",
      "zh": "紡織品與紡織科技",
      "en": "Textiles and Textile Technology",
      "framework": "",
      "frameworkEn": ""
    }
  ]
}
