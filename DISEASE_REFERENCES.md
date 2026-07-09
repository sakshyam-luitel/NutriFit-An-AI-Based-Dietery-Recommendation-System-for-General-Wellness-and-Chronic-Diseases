# Disease Nutrient Influence Profiles - Medical References

This document provides the scientific and clinical references used to determine the nutrient influence profiles in `diseases.csv`. The influence values (-1.0 to 1.0) represent soft nutritional constraints based on established medical nutrition therapy guidelines.

## Methodology

Each disease's nutrient influence profile was derived from:
1. Clinical nutrition guidelines from major medical organizations
2. Medical nutrition therapy (MNT) protocols
3. Peer-reviewed research on diet-disease relationships
4. WHO and national health organization recommendations

**Influence Scale:**
- `-1.0 to -0.5`: Strong restriction recommended
- `-0.5 to -0.2`: Moderate restriction recommended  
- `-0.2 to 0.2`: Neutral / no specific restriction
- `0.2 to 0.5`: Moderate increase beneficial
- `0.5 to 1.0`: Strong increase beneficial

---

## Primary References by Disease Category

### 1. Metabolic Diseases (IDs 1-12)

#### Type 1 & Type 2 Diabetes, Prediabetes, Gestational Diabetes
**Key Constraints:** Low sugar (-0.8 to -0.9), low refined carbs (-0.4 to -0.5), high fiber (+0.7 to +0.8)

**References:**
1. American Diabetes Association. (2023). *Standards of Medical Care in Diabetes*. Diabetes Care, 46(Supplement 1), S1-S291. https://diabetesjournals.org/care/issue/46/Supplement_1
2. Evert, A. B., et al. (2019). Nutrition Therapy for Adults With Diabetes or Prediabetes: A Consensus Report. *Diabetes Care*, 42(5), 731-754. https://doi.org/10.2337/dci19-0014
3. Franz, M. J., et al. (2017). Academy of Nutrition and Dietetics Nutrition Practice Guideline for Type 1 and Type 2 Diabetes in Adults. *Journal of the Academy of Nutrition and Dietetics*, 117(10), 1637-1658.

#### Obesity & Metabolic Syndrome
**Key Constraints:** Reduced calories (-0.5), low saturated fat (-0.6), low sugar (-0.6 to -0.7), high fiber (+0.7 to +0.8)

**References:**
1. Jensen, M. D., et al. (2014). 2013 AHA/ACC/TOS Guideline for the Management of Overweight and Obesity in Adults. *Circulation*, 129(25 Suppl 2), S102-S138. https://doi.org/10.1161/01.cir.0000437739.71477.ee
2. Grundy, S. M., et al. (2005). Diagnosis and Management of the Metabolic Syndrome. *Circulation*, 112(17), 2735-2752.
3. WHO. (2020). *Obesity and overweight fact sheet*. World Health Organization. https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight

#### Thyroid Disorders (Hypothyroidism, Hyperthyroidism)
**Key Constraints:** Calorie adjustment based on metabolic rate, moderate iodine consideration

**References:**
1. Jonklaas, J., et al. (2014). Guidelines for the Treatment of Hypothyroidism. *Thyroid*, 24(12), 1670-1751.
2. Ross, D. S., et al. (2016). 2016 American Thyroid Association Guidelines for Diagnosis and Management of Hyperthyroidism. *Thyroid*, 26(10), 1343-1421.

#### PCOS (Polycystic Ovary Syndrome)
**Key Constraints:** Low sugar (-0.6), low refined carbs (-0.4), high fiber (+0.6)

**References:**
1. Teede, H. J., et al. (2018). Recommendations from the international evidence-based guideline for the assessment and management of polycystic ovary syndrome. *Human Reproduction*, 33(9), 1602-1618.
2. Moran, L. J., et al. (2013). Dietary composition in the treatment of polycystic ovary syndrome. *Cochrane Database of Systematic Reviews*.

---

### 2. Cardiovascular Diseases (IDs 13-24)

#### Hypertension
**Key Constraints:** Very low sodium (-0.9), moderate fat reduction (-0.2 to -0.4), high fiber (+0.5)

**References:**
1. Whelton, P. K., et al. (2018). 2017 ACC/AHA/AAPA/ABC/ACPM/AGS/APhA/ASH/ASPC/NMA/PCNA Guideline for the Prevention, Detection, Evaluation, and Management of High Blood Pressure in Adults. *Hypertension*, 71(6), e13-e115. https://doi.org/10.1161/HYP.0000000000000065
2. Sacks, F. M., et al. (2001). Effects on Blood Pressure of Reduced Dietary Sodium and the Dietary Approaches to Stop Hypertension (DASH) Diet. *New England Journal of Medicine*, 344(1), 3-10.
3. WHO. (2012). *Guideline: Sodium intake for adults and children*. World Health Organization.

#### Heart Failure & Coronary Artery Disease
**Key Constraints:** Low sodium (-0.6 to -0.9), low saturated fat (-0.7 to -0.8), high fiber (+0.6 to +0.7)

**References:**
1. Yancy, C. W., et al. (2017). 2017 ACC/AHA/HFSA Focused Update of the 2013 ACCF/AHA Guideline for the Management of Heart Failure. *Circulation*, 136(6), e137-e161.
2. Eckel, R. H., et al. (2014). 2013 AHA/ACC Guideline on Lifestyle Management to Reduce Cardiovascular Risk. *Circulation*, 129(25 Suppl 2), S76-S99.
3. Arnett, D. K., et al. (2019). 2019 ACC/AHA Guideline on the Primary Prevention of Cardiovascular Disease. *Circulation*, 140(11), e596-e646.

#### High Cholesterol & Atherosclerosis
**Key Constraints:** Very low saturated fat (-0.8 to -0.9), high fiber (+0.7 to +0.8)

**References:**
1. Grundy, S. M., et al. (2019). 2018 AHA/ACC/AACVPR/AAPA/ABC/ACPM/ADA/AGS/APhA/ASPC/NLA/PCNA Guideline on the Management of Blood Cholesterol. *Circulation*, 139(25), e1082-e1143.
2. Sacks, F. M., et al. (2017). Dietary Fats and Cardiovascular Disease: A Presidential Advisory From the American Heart Association. *Circulation*, 136(3), e1-e23.

---

### 3. Digestive Diseases (IDs 25-35)

#### Celiac Disease & Gluten Sensitivity
**Key Constraints:** Low carbs/gluten (-0.8 for celiac, -0.5 for sensitivity)

**References:**
1. Rubio-Tapia, A., et al. (2013). ACG Clinical Guidelines: Diagnosis and Management of Celiac Disease. *American Journal of Gastroenterology*, 108(5), 656-676.
2. Catassi, C., et al. (2015). Diagnosis of Non-Celiac Gluten Sensitivity (NCGS): The Salerno Experts' Criteria. *Nutrients*, 7(6), 4966-4977.

#### Inflammatory Bowel Disease (Crohn's, Ulcerative Colitis)
**Key Constraints:** Moderate fat reduction (-0.2 to -0.3), adequate protein (+0.4)

**References:**
1. Bischoff, S. C., et al. (2020). ESPEN practical guideline: Clinical Nutrition in inflammatory bowel disease. *Clinical Nutrition*, 39(3), 632-653.
2. Limdi, J. K. (2018). Dietary practices and inflammatory bowel disease. *Indian Journal of Gastroenterology*, 37(4), 284-292.

#### IBS (Irritable Bowel Syndrome)
**Key Constraints:** Moderate fiber adjustment, low FODMAPs consideration

**References:**
1. Lacy, B. E., et al. (2021). ACG Clinical Guideline: Management of Irritable Bowel Syndrome. *American Journal of Gastroenterology*, 116(1), 17-44.
2. Staudacher, H. M., & Whelan, K. (2017). The low FODMAP diet: recent advances in understanding its mechanisms and efficacy in IBS. *Gut*, 66(8), 1517-1527.

#### GERD & Gastritis
**Key Constraints:** Low fat (-0.3 to -0.4), avoid high-acid foods

**References:**
1. Katz, P. O., et al. (2013). Guidelines for the Diagnosis and Management of Gastroesophageal Reflux Disease. *American Journal of Gastroenterology*, 108(3), 308-328.
2. Sethi, S., & Richter, J. E. (2017). Diet and gastroesophageal reflux disease: role in pathogenesis and management. *Current Opinion in Gastroenterology*, 33(2), 107-111.

#### Pancreatitis
**Key Constraints:** Very low fat (-0.6 to -0.7), adequate protein (+0.4)

**References:**
1. Meier, R., et al. (2006). ESPEN Guidelines on Enteral Nutrition: Pancreas. *Clinical Nutrition*, 25(2), 275-284.
2. Tenner, S., et al. (2013). American College of Gastroenterology Guideline: Management of Acute Pancreatitis. *American Journal of Gastroenterology*, 108(9), 1400-1415.

---

### 4. Renal Diseases (IDs 36-40)

#### Chronic Kidney Disease
**Key Constraints:** Low sodium (-0.7), reduced protein (-0.6 for advanced CKD), low phosphorus

**References:**
1. Kidney Disease: Improving Global Outcomes (KDIGO). (2020). KDIGO 2020 Clinical Practice Guideline for Diabetes Management in Chronic Kidney Disease. *Kidney International*, 98(4S), S1-S115.
2. Ikizler, T. A., et al. (2020). KDOQI Clinical Practice Guideline for Nutrition in CKD: 2020 Update. *American Journal of Kidney Diseases*, 76(3 Suppl 1), S1-S107.
3. National Kidney Foundation. (2021). *Nutrition and Chronic Kidney Disease*. https://www.kidney.org/nutrition

#### Kidney Stones
**Key Constraints:** Low sodium (-0.5), moderate protein reduction (-0.3), adequate hydration

**References:**
1. Pearle, M. S., et al. (2014). Medical Management of Kidney Stones: AUA Guideline. *Journal of Urology*, 192(2), 316-324.
2. Ferraro, P. M., et al. (2016). Dietary Protein and Potassium, Diet–Dependent Net Acid Load, and Risk of Incident Kidney Stones. *Clinical Journal of the American Society of Nephrology*, 11(10), 1834-1844.

---

### 5. Hepatic Diseases (IDs 46-50)

#### Non-Alcoholic Fatty Liver Disease (NAFLD)
**Key Constraints:** Reduced calories (-0.2), low saturated fat (-0.6), low sugar (-0.6), high fiber (+0.6)

**References:**
1. Chalasani, N., et al. (2018). The diagnosis and management of nonalcoholic fatty liver disease: Practice guidance from the AASLD. *Hepatology*, 67(1), 328-357.
2. EASL-EASD-EASO. (2016). Clinical Practice Guidelines for the management of non-alcoholic fatty liver disease. *Journal of Hepatology*, 64(6), 1388-1402.

#### Cirrhosis
**Key Constraints:** Low sodium (-0.8), adequate protein (variable), reduced fat (-0.3 to -0.5)

**References:**
1. European Association for the Study of the Liver. (2019). EASL Clinical Practice Guidelines on nutrition in chronic liver disease. *Journal of Hepatology*, 70(1), 172-193.
2. Amodio, P., et al. (2019). The nutritional management of hepatic encephalopathy in patients with cirrhosis: ISHEN practice guidelines. *Hepatology*, 70(1), 245-258.

---

### 6. Respiratory Diseases (IDs 41-45)

#### COPD
**Key Constraints:** Higher calories (+0.2), adequate protein (+0.5), low sodium (-0.3)

**References:**
1. Collins, P. F., et al. (2012). Nutritional support in chronic obstructive pulmonary disease: a systematic review and meta-analysis. *American Journal of Clinical Nutrition*, 95(6), 1385-1395.
2. Schols, A. M., et al. (2014). Nutritional assessment and therapy in COPD: a European Respiratory Society statement. *European Respiratory Journal*, 44(6), 1504-1520.

#### Cystic Fibrosis
**Key Constraints:** High calories (+0.3), high fat (+0.2), high protein (+0.5)

**References:**
1. Turck, D., et al. (2016). ESPEN-ESPGHAN-ECFS guidelines on nutrition care for infants, children, and adults with cystic fibrosis. *Clinical Nutrition*, 35(3), 557-577.
2. Cystic Fibrosis Foundation. (2021). *Nutrition Basics*. https://www.cff.org/Life-With-CF/Daily-Life/Fitness-and-Nutrition/Nutrition/

---

### 7. Neurological Diseases (IDs 51-56)

#### Epilepsy
**Key Constraints:** Ketogenic diet consideration - higher fat (+0.3), lower carbs (-0.4), lower sugar (-0.5)

**References:**
1. Kossoff, E. H., et al. (2018). Optimal clinical management of children receiving dietary therapies for epilepsy: Updated recommendations of the International Ketogenic Diet Study Group. *Epilepsia Open*, 3(2), 175-192.
2. Martin-McGill, K. J., et al. (2020). Ketogenic diets for drug-resistant epilepsy. *Cochrane Database of Systematic Reviews*.

#### Parkinson's Disease
**Key Constraints:** Adequate protein (+0.4), high fiber (+0.4)

**References:**
1. Barichella, M., et al. (2017). Dietary habits and neurological features of Parkinson's disease patients: Implications for practice. *Clinical Nutrition*, 36(4), 1054-1061.
2. Seidl, S. E., et al. (2014). The emerging role of nutrition in Parkinson's disease. *Frontiers in Aging Neuroscience*, 6, 36.

#### Alzheimer's Disease
**Key Constraints:** Mediterranean diet pattern, low saturated fat (-0.3), high fiber (+0.5)

**References:**
1. Morris, M. C., et al. (2015). MIND diet associated with reduced incidence of Alzheimer's disease. *Alzheimer's & Dementia*, 11(9), 1007-1014.
2. Berti, V., et al. (2018). Nutrient patterns and brain biomarkers of Alzheimer's disease in cognitively normal individuals. *Journal of Nutrition, Health & Aging*, 22(2), 185-194.

---

### 8. Autoimmune Diseases (IDs 57-63)

#### Rheumatoid Arthritis & Lupus
**Key Constraints:** Anti-inflammatory diet, moderate fat reduction (-0.2 to -0.3), high fiber (+0.4 to +0.5)

**References:**
1. Philippou, E., & Nikiphorou, E. (2018). Are we really what we eat? Nutrition and its role in the onset of rheumatoid arthritis. *Autoimmunity Reviews*, 17(11), 1074-1077.
2. Klack, K., et al. (2012). Diet and nutritional aspects in systemic lupus erythematosus. *Revista Brasileira de Reumatologia*, 52(3), 395-408.

---

### 9. Allergies & Intolerances (IDs 64-71)

#### Lactose Intolerance
**References:**
1. Misselwitz, B., et al. (2019). Update on lactose malabsorption and intolerance: pathogenesis, diagnosis and clinical management. *Gut*, 68(11), 2080-2091.

#### Food Allergies (Nuts, Shellfish, Eggs, Soy, Wheat)
**References:**
1. Boyce, J. A., et al. (2010). Guidelines for the Diagnosis and Management of Food Allergy in the United States. *Journal of Allergy and Clinical Immunology*, 126(6 Suppl), S1-S58.
2. NIAID-Sponsored Expert Panel. (2017). Addendum Guidelines for the Prevention of Peanut Allergy in the United States. *Journal of Allergy and Clinical Immunology*, 139(1), 29-44.

---

### 10. Mental Health Conditions (IDs 72-81)

#### Depression & Anxiety
**Key Constraints:** Mediterranean-style diet, moderate sugar reduction (-0.3), high fiber (+0.3 to +0.4)

**References:**
1. Jacka, F. N., et al. (2017). A randomised controlled trial of dietary improvement for adults with major depression (the 'SMILES' trial). *BMC Medicine*, 15(1), 23.
2. Firth, J., et al. (2019). The Effects of Dietary Improvement on Symptoms of Depression and Anxiety: A Meta-Analysis of Randomized Controlled Trials. *Psychosomatic Medicine*, 81(3), 265-280.
3. Marx, W., et al. (2017). Nutritional psychiatry: the present state of the evidence. *Proceedings of the Nutrition Society*, 76(4), 427-436.

#### ADHD
**Key Constraints:** Low sugar (-0.4), adequate protein (+0.3)

**References:**
1. Pelsser, L. M., et al. (2017). Diet and ADHD, Reviewing the Evidence: A Systematic Review of Meta-Analyses of Double-Blind Placebo-Controlled Trials. *PLoS ONE*, 12(1), e0169277.

---

### 11. Cancer (IDs 82-91)

**General Cancer Nutrition Guidelines:**
**Key Constraints:** Adequate protein (+0.4 to +0.5), high fiber (+0.4 to +0.7), moderate fat, low processed foods

**References:**
1. Rock, C. L., et al. (2020). American Cancer Society guideline for diet and physical activity for cancer prevention. *CA: A Cancer Journal for Clinicians*, 70(4), 245-271.
2. World Cancer Research Fund/American Institute for Cancer Research. (2018). *Diet, Nutrition, Physical Activity and Cancer: a Global Perspective*. Continuous Update Project Expert Report.
3. Arends, J., et al. (2017). ESPEN guidelines on nutrition in cancer patients. *Clinical Nutrition*, 36(1), 11-48.

---

### 12. Musculoskeletal Conditions (IDs 92-97)

#### Osteoarthritis & Inflammatory Joint Conditions
**Key Constraints:** Anti-inflammatory diet, moderate fat reduction (-0.2 to -0.3), high fiber (+0.3 to +0.4)

**References:**
1. Messier, S. P., et al. (2013). Effects of Intensive Diet and Exercise on Knee Joint Loads, Inflammation, and Clinical Outcomes Among Overweight and Obese Adults With Knee Osteoarthritis. *JAMA*, 310(12), 1263-1273.
2. Thomas, S., et al. (2018). What is the evidence for a role for diet and nutrition in osteoarthritis? *Rheumatology*, 57(suppl_4), iv61-iv74.

---

### 13. Dermatological Conditions (IDs 98-102)

#### Acne, Eczema, Psoriasis
**Key Constraints:** Low sugar (-0.3 to -0.5), low saturated fat (-0.3 to -0.4), anti-inflammatory

**References:**
1. Burris, J., et al. (2013). Acne: the role of medical nutrition therapy. *Journal of the Academy of Nutrition and Dietetics*, 113(3), 416-430.
2. Katta, R., & Desai, S. P. (2014). Diet and dermatology: the role of dietary intervention in skin disease. *Journal of Clinical and Aesthetic Dermatology*, 7(7), 46-51.
3. Ford, A. R., et al. (2018). Dietary Recommendations for Adults With Psoriasis or Psoriatic Arthritis From the Medical Board of the National Psoriasis Foundation. *JAMA Dermatology*, 154(8), 934-950.

---

### 14. Nutritional Deficiencies (IDs 108-120)

#### Gout
**Key Constraints:** Low protein (-0.4), low purine foods, adequate hydration

**References:**
1. FitzGerald, J. D., et al. (2020). 2020 American College of Rheumatology Guideline for the Management of Gout. *Arthritis Care & Research*, 72(6), 744-760.
2. Choi, H. K., et al. (2004). Purine-Rich Foods, Dairy and Protein Intake, and the Risk of Gout in Men. *New England Journal of Medicine*, 350(11), 1093-1103.

#### Osteoporosis
**Key Constraints:** Adequate protein (+0.4), calcium consideration, low sodium (-0.2)

**References:**
1. Weaver, C. M., et al. (2016). The National Osteoporosis Foundation's position statement on peak bone mass development and lifestyle factors. *Osteoporosis International*, 27(4), 1281-1386.
2. Rizzoli, R., et al. (2014). The role of dietary protein and vitamin D in maintaining musculoskeletal health in postmenopausal women. *Osteoporosis International*, 25(5), 1373-1382.

#### Anemia & Iron Deficiency
**Key Constraints:** High protein (+0.4 to +0.5), iron-rich foods, vitamin C for absorption

**References:**
1. Camaschella, C. (2015). Iron-Deficiency Anemia. *New England Journal of Medicine*, 372(19), 1832-1843.
2. WHO. (2011). *Guideline: Intermittent iron and folic acid supplementation*. World Health Organization.

---

## Summary of Key Sources

### Major Clinical Guidelines Organizations:
1. **American Diabetes Association (ADA)** - Diabetes nutrition guidelines
2. **American Heart Association (AHA)** - Cardiovascular nutrition guidelines
3. **American College of Cardiology (ACC)** - Heart disease management
4. **National Kidney Foundation / KDIGO** - Renal nutrition guidelines
5. **European Society for Clinical Nutrition and Metabolism (ESPEN)** - Clinical nutrition guidelines
6. **Academy of Nutrition and Dietetics** - Medical nutrition therapy
7. **World Health Organization (WHO)** - Global nutrition recommendations
8. **American Cancer Society** - Cancer prevention nutrition
9. **World Cancer Research Fund** - Diet and cancer research

### Key Textbooks:
1. Mahan, L. K., & Raymond, J. L. (2017). *Krause's Food & the Nutrition Care Process* (14th ed.). Elsevier.
2. Ross, A. C., et al. (2014). *Modern Nutrition in Health and Disease* (11th ed.). Lippincott Williams & Wilkins.
3. Nelms, M., et al. (2016). *Nutrition Therapy and Pathophysiology* (3rd ed.). Cengage Learning.

---

## Disclaimer

The nutrient influence profiles in this system are derived from established medical guidelines and are intended for **educational and informational purposes only**. They represent general dietary considerations and should not be used as a substitute for professional medical advice, diagnosis, or treatment.

Individual nutritional needs vary significantly based on:
- Disease severity and stage
- Medications and treatments
- Comorbidities
- Individual tolerance and preferences
- Healthcare provider recommendations

**Always consult with a registered dietitian or healthcare provider for personalized nutrition advice.**

---

*Last updated: February 2025*
*Document version: 1.0*
