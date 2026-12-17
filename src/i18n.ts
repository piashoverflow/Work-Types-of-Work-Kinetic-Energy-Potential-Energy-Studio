import { Lang } from './types';

export interface Translations {
  studioTitle: string;
  studioShortTitle: string;
  reset: string;
  play: string;
  pause: string;
  replay: string;
  tabs: {
    work: string;
    workShort: string;
    kinetic: string;
    kineticShort: string;
    potential: string;
    potentialShort: string;
  };
  controlsHeader: string;
  telemetryHeader: string;
  // Module 1
  m1: {
    sectionTitle: string;
    workTypeTitle: string;
    typePositive: string;
    typeZero: string;
    typeNegative: string;
    forceLabel: string;
    angleLabel: string;
    displacementLabel: string;
    scenariosTitle: string;
    scenarioFree: string;
    scenarioLoadHead: string;
    scenarioCircular: string;
    scenarioLifting: string;
    scenarioFriction: string;
    dragHint: string;
    statusPositiveTitle: string;
    statusPositiveDesc: string;
    statusZeroTitle: string;
    statusZeroDesc: string;
    statusNegativeTitle: string;
    statusNegativeDesc: string;
    workDone: string;
    effectiveForce: string;
    perpForce: string;
    equationTitle: string;
    unitDimTitle: string;
    siUnit: string;
    dimension: string;
    workAngleCurve: string;
    handWork: string;
    gravityWork: string;
    frictionForce: string;
    centripetalForce: string;
    normalForce: string;
    velocityTangent: string;
    displacementVec: string;
    appliedForceVec: string;
    animateMotion: string;
    pauseMotion: string;
  };
  // Module 2
  m2: {
    sectionTitle: string;
    massLabel: string;
    velocityLabel: string;
    quickCompareTitle: string;
    doubleVelocity: string;
    tripleVelocity: string;
    doubleMass: string;
    fireProjectile: string;
    baselineNote: string;
    presetsTitle: string;
    presetStandard: string;
    presetBullet: string;
    presetHeavy: string;
    kineticEnergy: string;
    linearMomentum: string;
    planksPenetrated: string;
    stoppingDistance: string;
    planksUnit: string;
    theoremTitle: string;
    momentumCompareTitle: string;
    ekFormulaTitle: string;
    plankRigTitle: string;
    graphTitle: string;
    resistForceLabel: string;
    energyPerPlankLabel: string;
    quadrupleRule: string;
    remainingEk: string;
    stoppedAt: string;
  };
  // Module 3
  m3: {
    sectionTitle: string;
    modeGravity: string;
    modeElastic: string;
    massLabel: string;
    heightLabel: string;
    rampAngleLabel: string;
    datumTitle: string;
    datumGround: string;
    datumTable: string;
    animateLift: string;
    springConstLabel: string;
    springDispLabel: string;
    releaseOsc: string;
    stopOsc: string;
    setEquilibrium: string;
    dragSpringHint: string;
    dragHeightHint: string;
    gravPotentialTitle: string;
    relPotential: string;
    workFromGround: string;
    pathCompareTitle: string;
    verticalCrane: string;
    inclinedRamp: string;
    rampLength: string;
    appliedForce: string;
    datumInsightTitle: string;
    datumInsightBody: string;
    storedElasticTitle: string;
    restoringForce: string;
    externalForce: string;
    springState: string;
    stateStretched: string;
    stateCompressed: string;
    stateEquilibrium: string;
    areaFormulaTitle: string;
    fxGraphTitle: string;
    springBenchTitle: string;
    totalEnergy: string;
    kineticEnergyShort: string;
    potentialEnergyShort: string;
    sameHeightProof: string;
  };
}

export const DICTIONARY: Record<Lang, Translations> = {
  bn: {
    studioTitle: 'কাজ, কাজের প্রকারভেদ, গতিশক্তি ও বিভব শক্তি স্টুডিও',
    studioShortTitle: 'কাজ, গতিশক্তি ও বিভব শক্তি স্টুডিও',
    reset: 'রিসেট',
    play: 'চালান',
    pause: 'বিরতি',
    replay: 'পুনরায় চালান',
    tabs: {
      work: 'মডিউল ১: কাজ ও কাজের প্রকারভেদ',
      workShort: '১. কাজ',
      kinetic: 'মডিউল ২: গতিশক্তি ও উপপাদ্য',
      kineticShort: '২. গতিশক্তি',
      potential: 'মডিউল ৩: বিভব শক্তি স্টুডিও',
      potentialShort: '৩. বিভব শক্তি',
    },
    controlsHeader: 'প্যারামিটার কন্ট্রোল ডক',
    telemetryHeader: 'লাইভ শক্তি ও পরিমাপ প্যানেল',
    m1: {
      sectionTitle: 'বল, কোণ ও সরণ নিয়ন্ত্রণ',
      workTypeTitle: 'কাজের প্রকারভেদ নির্বাচন',
      typePositive: 'ধনাত্মক কাজ',
      typeZero: 'শূন্য কাজ',
      typeNegative: 'ঋণাত্মক কাজ',
      forceLabel: 'প্রযুক্ত বল (F)',
      angleLabel: 'কোণ (θ)',
      displacementLabel: 'সরণ (s)',
      scenariosTitle: 'ক্লাসিক বাস্তব দৃশ্যপট',
      scenarioFree: 'মুক্ত ভেক্টর ল্যাব (০°–১৮০°)',
      scenarioLoadHead: 'মাথায় বোঝা নিয়ে অনুভূমিক হাঁটা (θ = 90° ⇒ W = 0)',
      scenarioCircular: 'সুষম বৃত্তাকার গতিতে কেন্দ্রমুখী বল (θ = 90° ⇒ W = 0)',
      scenarioLifting: 'বস্তু উপরে তোলা: হাতের কাজ (+mgh) বনাম অভিকর্ষের কাজ (-mgh)',
      scenarioFriction: 'পিছলে যাওয়া বাক্সের বিরুদ্ধে ঘর্ষণ বল (θ = 180° ⇒ W = -fₖs)',
      dragHint: 'ক্যানভাসে সবুজ বল ভেক্টরটি (F) ধরে ০° থেকে ১৮০° পর্যন্ত ঘোরান',
      statusPositiveTitle: 'ধনাত্মক কাজ (W > 0 — বলের দ্বারা কাজ)',
      statusPositiveDesc: 'cos θ > 0 হওয়ায় বলের অনুভূমিক উপাংশ সরণের দিকে ক্রিয়া করে; বস্তুর বেগ ও গতিশক্তি বৃদ্ধি পায়।',
      statusZeroTitle: 'শূন্য কাজ (W = 0 — বল ও সরণ পরস্পর লম্ব)',
      statusZeroDesc: 'cos 90° = 0 হওয়ায় সরণের দিকে বলের কোনো উপাংশ নেই; এই বল কোনো কাজ সম্পাদন করে না।',
      statusNegativeTitle: 'ঋণাত্মক কাজ (W < 0 — বলের বিরুদ্ধে কাজ)',
      statusNegativeDesc: 'cos θ < 0 হওয়ায় বলের অনুভূমিক উপাংশ গতির বিপরীতে ক্রিয়া করে; বস্তুটির বেগ ও গতিশক্তি হ্রাস পায়।',
      workDone: 'কৃতকাজ (W)',
      effectiveForce: 'কার্যকরী বল (F cos θ)',
      perpForce: 'লম্ব উপাংশ (F sin θ)',
      equationTitle: 'লাইভ সমীকরণ প্রতিস্থাপন',
      unitDimTitle: 'এসআই একক ও মাত্রা',
      siUnit: 'এসআই একক',
      dimension: 'মাত্রা সমীকরণ',
      workAngleCurve: 'কোণের সাথে কৃতকাজের পরিবর্তন (W বনাম θ)',
      handWork: 'হাতের দ্বারা কাজ (+mgh)',
      gravityWork: 'অভিকর্ষের কাজ (−mgh)',
      frictionForce: 'ঘর্ষণ বল fₖ',
      centripetalForce: 'কেন্দ্রমুখী বল F꜀',
      normalForce: 'উর্ধ্বমুখী বল F',
      velocityTangent: 'সরণ ds',
      displacementVec: 'সরণ s',
      appliedForceVec: 'প্রযুক্ত বল F',
      animateMotion: 'গতি অ্যানিমেশন চালু',
      pauseMotion: 'গতি বিরতি',
    },
    m2: {
      sectionTitle: 'ভর ও বেগ নিয়ন্ত্রণ',
      massLabel: 'বস্তু / গুলির ভর (m)',
      velocityLabel: 'নিক্ষেপণ বেগ (v)',
      quickCompareTitle: 'তাৎক্ষণিক তুলনা বাটন',
      doubleVelocity: 'বেগ দ্বিগুণ (2v)',
      tripleVelocity: 'বেগ তিনগুণ (3v)',
      doubleMass: 'ভর দ্বিগুণ (2m)',
      fireProjectile: 'তক্তায় গুলি ছুড়ুন',
      baselineNote: 'প্রতিটি তক্তার বাধাদানকারী শক্তি ২০০ J (F = ৪০০০ N, পুরুত্ব ৫ cm)।',
      presetsTitle: 'বস্তুর প্রিসেট',
      presetStandard: 'আদর্শ প্রজেক্টাইল (১ kg, ২০ m/s)',
      presetBullet: 'হালকা বুলেট (০.০৫ kg, ৮০ m/s)',
      presetHeavy: 'ভারী স্টিল বল (৪ kg, ২০ m/s)',
      kineticEnergy: 'গতিশক্তি (Eₖ)',
      linearMomentum: 'রৈখিক ভরবেগ (p = mv)',
      planksPenetrated: 'ভেদকৃত তক্তার সংখ্যা (n)',
      stoppingDistance: 'অতিক্রান্ত দূরত্ব (s)',
      planksUnit: 'টি তক্তা',
      theoremTitle: 'কাজ-শক্তি উপপাদ্য',
      momentumCompareTitle: 'গতিশক্তি বনাম ভরবেগ তুলনা',
      ekFormulaTitle: 'গতিশক্তির সূত্র ও মান',
      plankRigTitle: 'কাঠের তক্তা ভেদ করার পরীক্ষা (n ∝ v²)',
      graphTitle: 'গতিশক্তি বনাম বেগ প্যারাবোলিক লেখচিত্র (Eₖ বনাম v)',
      resistForceLabel: 'বাধাদানকারী বল',
      energyPerPlankLabel: 'প্রতি তক্তায় ব্যয়িত শক্তি',
      quadrupleRule: 'বেগ ২ গুণ করলে গতিশক্তি ও ভেদকৃত তক্তা ৪ গুণ হয় (২² = ৪); ৩ গুণ করলে ৯ গুণ হয় (৩² = ৯)।',
      remainingEk: 'অবশিষ্ট শক্তি',
      stoppedAt: 'থেমেছে',
    },
    m3: {
      sectionTitle: 'বিভব শক্তি মোড ও কন্ট্রোল',
      modeGravity: 'অভিকর্ষজ বিভব শক্তি (mgh)',
      modeElastic: 'স্প্রিং বিভব শক্তি (½kx²)',
      massLabel: 'বস্তুর ভর (m)',
      heightLabel: 'উল্লম্ব উচ্চতা (h)',
      rampAngleLabel: 'হেলানো তলের কোণ (θ)',
      datumTitle: 'শূন্য-বিভব প্রসঙ্গ তল (Reference Datum)',
      datumGround: 'ভূমি তল (h₀ = 0 m)',
      datumTable: 'টেবিল তল (h₀ = 5 m)',
      animateLift: 'উত্তোলন অ্যানিমেশন চালান',
      springConstLabel: 'স্প্রিং ধ্রুবক (k)',
      springDispLabel: 'সরণ / প্রসারণ (x)',
      releaseOsc: 'সরল ছন্দিত স্পন্দন চালান',
      stopOsc: 'স্পন্দন থামান',
      setEquilibrium: 'সাম্যাবস্থা (x = 0)',
      dragSpringHint: 'ক্যানভাসে ব্লকটি বামে বা ডানে টেনে স্প্রিং সংকুচিত বা প্রসারিত করুন',
      dragHeightHint: 'ক্যানভাসে ব্লকগুলো উপরে-নিচে টেনে উচ্চতা পরিবর্তন করুন',
      gravPotentialTitle: 'অভিকর্ষজ বিভব শক্তি',
      relPotential: 'প্রসঙ্গ তল সাপেক্ষে বিভব শক্তি',
      workFromGround: 'ভূমি থেকে মোট কৃতকাজ (mgh)',
      pathCompareTitle: 'পথ-নিরপেক্ষতা যাচাই (ক্রেন বনাম ঢাল)',
      verticalCrane: 'উল্লম্ব ক্রেন',
      inclinedRamp: 'মসৃণ হেলানো তল',
      rampLength: 'ঢালের দৈর্ঘ্য (L)',
      appliedForce: 'প্রয়োজনীয় বল',
      datumInsightTitle: 'প্রসঙ্গ তল নীতি',
      datumInsightBody: 'বিভব শক্তির মান প্রসঙ্গ তলের ওপর নির্ভর করে, কিন্তু ভৌত কাজের জন্য কেবল উচ্চতার পরিবর্তন ΔEₚ = mgΔh গুরুত্বপূর্ণ।',
      storedElasticTitle: 'সঞ্চিত স্থিতিস্থাপক বিভব শক্তি',
      restoringForce: 'প্রত্যয়নী বল (Fₛ = −kx)',
      externalForce: 'প্রযুক্ত বল (F = kx)',
      springState: 'স্প্রিং-এর অবস্থা',
      stateStretched: 'প্রসারিত (x > 0)',
      stateCompressed: 'সংকুচিত (x < 0)',
      stateEquilibrium: 'সাম্যাবস্থা (x = 0)',
      areaFormulaTitle: 'F-x লেখচিত্রের ক্ষেত্রফল সূত্র',
      fxGraphTitle: 'বল বনাম সরণ লেখচিত্র (F বনাম x) — ছায়াযুক্ত ক্ষেত্রফল = ½kx²',
      springBenchTitle: 'অনুভূমিক স্প্রিং পরীক্ষাগার (হুকের সূত্র: Fₛ = −kx)',
      totalEnergy: 'মোট যান্ত্রিক শক্তি',
      kineticEnergyShort: 'গতিশক্তি Eₖ',
      potentialEnergyShort: 'বিভব শক্তি Eₚ',
      sameHeightProof: 'উভয় পথেই একই উচ্চতা h ⇒ সমান বিভব শক্তি Eₚ = mgh',
    },
  },
  en: {
    studioTitle: 'Work, Types of Work, Kinetic Energy & Potential Energy Studio',
    studioShortTitle: 'Work, Kinetic & Potential Energy Studio',
    reset: 'Reset',
    play: 'Play',
    pause: 'Pause',
    replay: 'Replay',
    tabs: {
      work: 'Module 1: Work & Types of Work',
      workShort: '1. Work',
      kinetic: 'Module 2: Kinetic Energy & Theorem',
      kineticShort: '2. Kinetic Energy',
      potential: 'Module 3: Potential Energy Studio',
      potentialShort: '3. Potential Energy',
    },
    controlsHeader: 'Parameter Control Dock',
    telemetryHeader: 'Live Energy & Telemetry Panel',
    m1: {
      sectionTitle: 'Force, Angle & Displacement Controls',
      workTypeTitle: 'Work Type Selector',
      typePositive: 'Positive',
      typeZero: 'Zero Work',
      typeNegative: 'Negative',
      forceLabel: 'Applied Force (F)',
      angleLabel: 'Angle (θ)',
      displacementLabel: 'Displacement (s)',
      scenariosTitle: 'Classic Real-World Scenarios',
      scenarioFree: 'Interactive Vector Rig (0°–180°)',
      scenarioLoadHead: 'Walking Carrying Load on Head (θ = 90° ⇒ W = 0)',
      scenarioCircular: 'Uniform Circular Motion Centripetal Force (θ = 90° ⇒ W = 0)',
      scenarioLifting: 'Lifting Object Upward: Hand (+mgh) vs Gravity (-mgh)',
      scenarioFriction: 'Friction Opposing a Sliding Box (θ = 180° ⇒ W = -fₖs)',
      dragHint: 'Drag the emerald Force vector (F) directly around the protractor from 0° to 180°',
      statusPositiveTitle: 'Positive Work (W > 0 — Work by Force)',
      statusPositiveDesc: 'cos θ > 0 so the effective horizontal component assists motion; speed and kinetic energy increase.',
      statusZeroTitle: 'Zero Work (W = 0 — Perpendicular Force)',
      statusZeroDesc: 'cos 90° = 0 so there is no force component along displacement; this force transfers zero energy.',
      statusNegativeTitle: 'Negative Work (W < 0 — Work Against Force)',
      statusNegativeDesc: 'cos θ < 0 so the effective horizontal component opposes motion; the body decelerates and loses kinetic energy.',
      workDone: 'Mechanical Work (W)',
      effectiveForce: 'Effective Force (F cos θ)',
      perpForce: 'Perpendicular Comp. (F sin θ)',
      equationTitle: 'Live Equation Substitution',
      unitDimTitle: 'SI Unit & Dimension',
      siUnit: 'SI Unit',
      dimension: 'Dimension',
      workAngleCurve: 'Work vs Angle Curve (W vs θ)',
      handWork: 'Work by Hand (+mgh)',
      gravityWork: 'Work by Gravity (−mgh)',
      frictionForce: 'Friction fₖ',
      centripetalForce: 'Centripetal F꜀',
      normalForce: 'Support Force F',
      velocityTangent: 'Step ds',
      displacementVec: 'Displacement s',
      appliedForceVec: 'Applied Force F',
      animateMotion: 'Animate Motion',
      pauseMotion: 'Pause Motion',
    },
    m2: {
      sectionTitle: 'Mass & Velocity Controls',
      massLabel: 'Projectile / Body Mass (m)',
      velocityLabel: 'Launch Velocity (v)',
      quickCompareTitle: 'Quick Comparison Actions',
      doubleVelocity: 'Double Velocity (2v)',
      tripleVelocity: 'Triple Velocity (3v)',
      doubleMass: 'Double Mass (2m)',
      fireProjectile: 'Launch Projectile',
      baselineNote: 'Each wooden plank absorbs 200 J (constant F_resist = 4000 N, thickness 5 cm).',
      presetsTitle: 'Object Presets',
      presetStandard: 'Standard Lab Mass (1 kg, 20 m/s)',
      presetBullet: 'High-Speed Bullet (0.05 kg, 80 m/s)',
      presetHeavy: 'Heavy Steel Sphere (4 kg, 20 m/s)',
      kineticEnergy: 'Kinetic Energy (Eₖ)',
      linearMomentum: 'Linear Momentum (p = mv)',
      planksPenetrated: 'Planks Penetrated (n)',
      stoppingDistance: 'Stopping Distance (s)',
      planksUnit: 'planks',
      theoremTitle: 'Work-Energy Theorem',
      momentumCompareTitle: 'Kinetic Energy vs Momentum Gauge',
      ekFormulaTitle: 'Live Kinetic Formula',
      plankRigTitle: 'Ballistic Wooden Plank Penetration Experiment (n ∝ v²)',
      graphTitle: 'Live Kinetic Energy vs Velocity Curve (Eₖ vs v)',
      resistForceLabel: 'Resistive Force',
      energyPerPlankLabel: 'Energy per Plank',
      quadrupleRule: 'Doubling velocity (2v) quadruples kinetic energy and planks penetrated (4×); tripling (3v) multiplies them by 9×.',
      remainingEk: 'Remaining Eₖ',
      stoppedAt: 'Stopped at',
    },
    m3: {
      sectionTitle: 'Potential Energy Mode & Controls',
      modeGravity: 'Gravitational (mgh)',
      modeElastic: 'Elastic Spring (½kx²)',
      massLabel: 'Block Mass (m)',
      heightLabel: 'Vertical Height (h)',
      rampAngleLabel: 'Ramp Angle (θ)',
      datumTitle: 'Zero-Potential Reference Datum',
      datumGround: 'Ground Level (h₀ = 0 m)',
      datumTable: 'Table Top (h₀ = 5 m)',
      animateLift: 'Animate Elevation',
      springConstLabel: 'Spring Constant (k)',
      springDispLabel: 'Displacement (x)',
      releaseOsc: 'Release Oscillation',
      stopOsc: 'Stop Oscillation',
      setEquilibrium: 'Equilibrium (x = 0)',
      dragSpringHint: 'Drag the block left or right on the bench to compress or stretch the spring',
      dragHeightHint: 'Drag the elevation handle vertically on the stage to adjust height h',
      gravPotentialTitle: 'Gravitational Potential Energy',
      relPotential: 'Potential Energy vs Datum',
      workFromGround: 'Work Lifted from Ground (mgh)',
      pathCompareTitle: 'Path Independence (Crane vs Ramp)',
      verticalCrane: 'Vertical Crane',
      inclinedRamp: 'Smooth Inclined Ramp',
      rampLength: 'Ramp Length (L)',
      appliedForce: 'Required Force',
      datumInsightTitle: 'Reference Datum Principle',
      datumInsightBody: 'Absolute Eₚ depends on your chosen zero level, while physical work always depends strictly on height change ΔEₚ = mgΔh.',
      storedElasticTitle: 'Stored Elastic Potential Energy',
      restoringForce: 'Restoring Force (Fₛ = −kx)',
      externalForce: 'Applied Force (F = kx)',
      springState: 'Spring State',
      stateStretched: 'Stretched (x > 0)',
      stateCompressed: 'Compressed (x < 0)',
      stateEquilibrium: 'Equilibrium (x = 0)',
      areaFormulaTitle: 'Triangular F-x Area Calculation',
      fxGraphTitle: 'Force vs Displacement Graph (F vs x) — Shaded Area = ½kx²',
      springBenchTitle: 'Precision Coil Spring Bench (Hooke’s Law: Fₛ = −kx)',
      totalEnergy: 'Total Mechanical Energy',
      kineticEnergyShort: 'Kinetic Eₖ',
      potentialEnergyShort: 'Potential Eₚ',
      sameHeightProof: 'Equal vertical height h ⇒ Identical Potential Energy Eₚ = mgh',
    },
  },
};

export function formatNum(val: number, decimals = 1): string {
  if (Math.abs(val) < 1e-6) return (0).toFixed(decimals);
  return val.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
