/* ============================================================================
   Sports Arena — Inter-School / Chain / Intra Event & Group Definitions (v184)
   ============================================================================ */
(function (global) {
  'use strict';
  const SA = (global.SA = global.SA || {});
  SA.EVENTS = SA.EVENTS || {};

  SA.EVENTS.INTER_SCHOOL_SHEET_EVENTS = SA.EVENTS.INTER_SCHOOL_SHEET_EVENTS || [
    { stage: 'L.K.G', boys: ['75m Race', 'Shuttle Run', 'Long Jump'], girls: ['75m Race', 'Shuttle Run', 'Long Jump'], distance: '75m / Short' },
    { stage: 'U.K.G', boys: ['75m Race', 'Long Jump', 'Yoga'], girls: ['75m Race', 'Long Jump', 'Yoga'], distance: '75m / Short' },
    { stage: 'I–II (Group Ka)', boys: ['75m Race', 'Shuttle Race', 'Long Jump', 'Yoga'], girls: ['75m Race', 'Shuttle Race', 'Long Jump', 'Yoga'], distance: '75m' },
    { stage: 'III–IV (Group Kha)', boys: ['100m Race', '200m Race', 'Long Jump', 'High Jump', 'Yoga', 'Gymnastics'], girls: ['100m Race', '200m Race', 'Long Jump', 'High Jump', 'Yoga', 'Gymnastics'], distance: '100m / 200m' },
    { stage: 'V+ (Group Ga)', boys: ['100m Race', '200m Race', 'Long Jump', 'High Jump', 'Yoga', 'Gymnastics'], girls: ['100m Race', '200m Race', 'Long Jump', 'High Jump', 'Yoga', 'Gymnastics'], distance: '100m / 200m' },
    { stage: 'Cultural (Ka / Kha)', boys: ['Drawing', 'Recitation', 'Chanting'], girls: ['Drawing', 'Recitation', 'Chanting'], distance: 'Stage / Room' },
    { stage: 'Teachers', boys: ['100m Race'], girls: ['50m Guli-Chamach'], distance: '50m / 100m' }
  ];

  SA.EVENTS.DEFAULT_GROUPS = SA.EVENTS.DEFAULT_GROUPS || {
    boys: [
      { id: 'A', label: 'ক বিভাগ (Group Ka)' },
      { id: 'B', label: 'খ বিভাগ (Group Kha)' },
      { id: 'C', label: 'গ বিভাগ (Group Ga)' }
    ],
    girls: [
      { id: 'A', label: 'ক বিভাগ (Group Ka)' },
      { id: 'B', label: 'খ বিভাগ (Group Kha)' },
      { id: 'C', label: 'গ বিভাগ (Group Ga)' }
    ],
    cult: [
      { id: 'A', label: 'ক বিভাগ (Group Ka)' },
      { id: 'B', label: 'খ বিভাগ (Group Kha)' }
    ],
    teach: [
      { id: '', label: 'শিক্ষক বিভাগ' }
    ]
  };

  SA.IntraEvents = SA.IntraEvents || {
    getSheetEvents() { return SA.EVENTS.INTER_SCHOOL_SHEET_EVENTS.slice(); },
    getGroups() { return SA.EVENTS.DEFAULT_GROUPS; },
    syncToRules() {
      try {
        if (SA.Rules && typeof SA.Rules.syncEventMaps === 'function') {
          SA.Rules.syncEventMaps();
        }
      } catch (_e) {}
    }
  };
})(window);
