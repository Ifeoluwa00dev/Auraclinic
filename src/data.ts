import { MedicalService, Doctor, BlogPost } from './types';

export const CLINIC_SERVICES: MedicalService[] = [
  {
    id: 'gen-consult',
    category: 'General',
    name: 'Comprehensive Medical Consultation',
    description: 'Complete head-to-toe health assessment, preventative screenings, and personalized lifestyle counseling with board-certified physicians.',
    duration: 30,
    priceRange: '$120 - $180',
    iconName: 'Stethoscope'
  },
  {
    id: 'diag-blood',
    category: 'Diagnostics',
    name: 'Advanced Laboratory Panel & Screening',
    description: 'Comprehensive metabolic profile, lipid panel, thyroid indicators, and blood cell counts for predictive clinical planning.',
    duration: 15,
    priceRange: '$90 - $150',
    iconName: 'Activity'
  },
  {
    id: 'derm-exam',
    category: 'Dermatology',
    name: 'Full-Body Dermatological Screening',
    description: 'Detailed computerized assessment of moles, lesions, and skin barriers for melanoma detection and advanced skin health optimization.',
    duration: 45,
    priceRange: '$180 - $250',
    iconName: 'Shield'
  },
  {
    id: 'derm-laser',
    category: 'Dermatology',
    name: 'Targeted Laser Skin Therapy',
    description: 'Non-invasive, state-of-the-art laser resurfacing for pigmentation, vascular targets, and structural collagen restoration.',
    duration: 60,
    priceRange: '$300 - $450',
    iconName: 'Sparkles'
  },
  {
    id: 'dent-clean',
    category: 'Dental',
    name: 'Premium Prophylaxis & Dental Cleaning',
    description: 'Ultrasonic plaque removal, enamel polishing, fluoride micro-treatment, and detailed digital oral health scans.',
    duration: 45,
    priceRange: '$100 - $160',
    iconName: 'Smile'
  },
  {
    id: 'dent-rest',
    category: 'Dental',
    name: 'Aesthetic Dental Restoration',
    description: 'Composite bio-compatible bonding, crown restorations, or precise root canal therapeutic interventions.',
    duration: 75,
    priceRange: '$250 - $600',
    iconName: 'HeartPulse'
  },
  {
    id: 'spec-cardio',
    category: 'Specialist',
    name: 'Cardiovascular Risk Assessment',
    description: 'Electrocardiogram (ECG) profiling, pulse wave analysis, and expert metabolic evaluation for coronary wellness.',
    duration: 60,
    priceRange: '$280 - $420',
    iconName: 'Heart'
  }
];

export const CLINIC_DOCTORS: Doctor[] = [
  {
    id: 'dr-vance',
    name: 'Dr. Sarah Vance, MD',
    title: 'Senior Medical Director',
    specialization: 'Preventative & General Medicine',
    qualifications: ['MD - Harvard Medical School', 'Residency - Massachusetts General Hospital', 'Board Certified in Family Medicine'],
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
    bio: 'Dr. Sarah Vance has over 15 years of experience leading clinical operations and wellness initiatives. She specializes in proactive metabolic health, preventative physicals, and complex diagnostic analysis.',
    certifications: ['American Board of Family Medicine (ABFM)', 'Fellow of the American Academy of Family Physicians (FAAFP)'],
    areasOfExpertise: ['Chronic Disease Prevention', 'Cardiometabolic Risk Profiling', 'Longevity Medicine', 'Endocrine Balance'],
    availabilityDays: ['Monday', 'Wednesday', 'Friday'],
    hoursRange: '09:00 - 17:00'
  },
  {
    id: 'dr-chen',
    name: 'Dr. Arthur Chen, MD, FAAD',
    title: 'Chief of Dermatology',
    specialization: 'Advanced Clinical & Aesthetic Dermatology',
    qualifications: ['MD - Stanford University School of Medicine', 'Dermatology Fellowship - UCSF Medical Center', 'Board Certified Dermatologist'],
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    bio: 'Dr. Chen is a leading dermatologist recognized for pioneer work in micro-surgical mole removal and laser skin therapies. He actively researches skin barrier biology and phototype damage recovery.',
    certifications: ['American Board of Dermatology (ABD)', 'American Society for Dermatologic Surgery (ASDS)'],
    areasOfExpertise: ['Early-Stage Melanoma Screening', 'Fractional CO2 Laser Therapy', 'Autoimmune Skin Conditions', 'Acne & Rosacea Control'],
    availabilityDays: ['Tuesday', 'Thursday'],
    hoursRange: '09:00 - 17:00'
  },
  {
    id: 'dr-karim',
    name: 'Dr. Amira Karim, DDS',
    title: 'Consultant Prosthodontist',
    specialization: 'Aesthetic & Cosmetic Dentistry',
    qualifications: ['DDS - Columbia University College of Dental Medicine', 'Advanced Education in General Dentistry - NYU', 'American Academy of Cosmetic Dentistry'],
    image: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=400',
    bio: 'Dr. Karim focuses on restorative artistry, combining cutting-edge structural dental biomaterials with advanced digital scanning to reconstruct comfortable, naturally gorgeous smiles.',
    certifications: ['American Board of General Dentistry (ABGD)', 'International Congress of Oral Implantologists (ICOI)'],
    areasOfExpertise: ['Full-Mouth Aesthetic Reconstruction', 'Minimally Invasive Dental Veneers', 'Digital Smile Design', 'CAD/CAM Guided Restorations'],
    availabilityDays: ['Monday', 'Tuesday', 'Thursday'],
    hoursRange: '09:00 - 17:00'
  }
];

export const CLINIC_BLOGS: BlogPost[] = [
  {
    id: 'blog-skin',
    title: 'Protecting Your Skin Barrier: A Clinical Guide',
    category: 'Dermatology',
    snippet: 'Discover the molecular mechanisms of the skin barrier and evidence-based dermatological practices to shield it from photo-damage and pollution.',
    content: `### The Science of the Skin Barrier

The stratum corneum is the outermost layer of the epidermis, acting as our primary line of defense against biological pathogens, mechanical stress, and trans-epidermal water loss. In clinical dermatology, keeping this barrier intact is the cornerstone of treating conditions like atopic dermatitis, dry skin, and premature aging.

#### Key Factors That Damage Your Barrier
*   **Excessive Ultraviolet (UV) Exposure:** UV radiation generates reactive oxygen species (ROS), breaking down collagen and cell membranes.
*   **Over-Exfoliation:** Using harsh physical scrubs or high-concentration chemical acids can strip the protective lipid matrix of ceramides, cholesterol, and free fatty acids.
*   **Environmental Pollution:** Particulate matter can enter micro-fissures and trigger inflammatory signaling pathways.

#### Evidence-Based Protective Habits
1.  **Broad-Spectrum Ceramic Photoprotection:** Use an SPF 30+ mineral sunscreen containing zinc oxide or titanium dioxide daily, regardless of weather.
2.  **Ceramide Lipids Restoration:** Look for physiological lipid creams formulated in the golden **3:1:1 ratio** (Ceramides, Cholesterol, Fatty Acids).
3.  **Mild Cleansers:** Switch from sodium lauryl sulfate (SLS) soaps to synthetic detergent-free (syndet) bars with neutral or slightly acidic pH.`,
    author: 'Dr. Arthur Chen, MD',
    date: 'May 14, 2026',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'blog-preventative',
    title: 'The Heart of Longevity: Proactive Screenings',
    category: 'General',
    snippet: 'Learn why routine metabolic panels and cardiovascular diagnostics are crucial for identifying sub-clinical markers before symptoms manifest.',
    content: `### Moving Beyond Symptom-Reactive Care

Modern medicine is undergoing a profound paradigm shift: transition from *treating active diseases* to *optimizing metabolic health span*. By tracking key biomarker directories before clinical symptoms appear, patient-physician alliances can construct powerful blockades against systemic decline.

#### Essential Screening Markers to Measure Annually
*   **Apolipoprotein B (ApoB):** A highly accurate metric of atherogenic particle counts, far superior to traditional LDL-C calculations alone.
*   **HOMA-IR (Homeostatic Model Assessment score):** Combining fasting insulin and blood glucose to spot insulin resistance long before Type II diabetes occurs.
*   **High-Sensitivity C-Reactive Protein (hs-CRP):** A critical marker indicating blood vessel micro-inflammation.

#### Proactive Action Guidelines
*   **Physical Activity Baseline:** Commit to a mixture of 150 minutes of Zone 2 steady-state cardiovascular training and 2 resistance sessions per week.
*   **Nutrient-Dense Profiles:** Prioritize leafy fibers, lean amino sources, and healthy omega-3 fatty acids to suppress baseline vascular stress.
*   **Restful Sleep Hygeine:** Standardize deep sleep cycles of 7 to 8.5 hours to allow neural glymphatic drainage and endocrine reset.`,
    author: 'Dr. Sarah Vance, MD',
    date: 'April 28, 2026',
    readTime: '7 min read',
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'blog-oral',
    title: 'Oral Microbiome: Gateway to Systemic Health',
    category: 'Dental',
    snippet: 'Exploring empirical links between periodontal pathogens, chronic systemic inflammation, and cardiovascular risk factors.',
    content: `### The Oral Metagenome and Your Health

The oral cavity is host to the second most diverse microbial community in the human body, harboring over 700 distinct species of bacteria. While healthy native species survive symbiotically, a dysbiotic balance can trigger direct periodontal damage with sweeping systemic impacts.

#### Periodontal Pathogens & The Circulatory Link
When disease-causing strains like *Porphyromonas gingivalis* build complex bio-films under the gum line, they cause a localized inflammatory response. This chronic infection makes blood vessel walls more permeable, allowing bacteria to enter the bloodstream directly (bacteremia).

#### Systemic Conditions Linked to Oral Health
*   **Cardiovascular Blockages:** Periodic bacteremia prompts endothelial plaques in coronary arteries to accumulate lipids faster.
*   **Pregnancy Outcomes:** Periodonitis inflammation markers are clinically tracked in elevated preterm weight-deficit risks.
*   **Glycemic Controls:** Inflammatory cytokines from oral gingivitis block insulin-receptor sensitivity.

#### Best Periodontal Care Practices
1.  **Interdental Flossing Daily:** Toothbrushes only clean about 60% of tooth surfaces. Flossing cleans the remaining 40% where bio-films thrive.
2.  **Professional Scalings:** Visit a dental clinic twice a year to remove hardened tartar (calculus) that cannot be brushed away at home.
3.  **Alcohol-Free Rinses:** Avoid abrasive sanitizing alcohol mouthwashes which kill beneficial native microtissues, drying the oral canal.`,
    author: 'Dr. Amira Karim, DDS',
    date: 'March 11, 2026',
    readTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=400'
  }
];
