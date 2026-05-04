/**
 * POPUP_TYPES — v5 (with Routing Logic)
 * ─────────────────────────────────────
 * - Includes getRoute(data) to handle clicks.
 * - Uses 'yaadId' from the data payload to build the link.
 */

const POPUP_TYPES = [

  // 1. היעד שלך התקבל
  {
    id: 'accepted',
    addToBell: true,
    // ── ROUTING LOGIC ──
    // Extracts 'yaadId' from the message data to build the URL
    getRoute: (d) => d.yaadId ? `/targets/${d.yaadId}` : '/targets', 
    
    header: { title: 'היעד שלך התקבל!' },
    subtitle: (d) => `${d.rachelName || 'שם הרח"ל'} אישר/ה את היעד "${d.yaadName || 'שם היעד'}", בקרוב נחל בעבודה`,
    body: (d) => '',
    highlight: (d) => d.yaadName || 'שם היעד',
    colors: {
      headerBg: '#F4E9FF', titleColor: '#562686', subtitleColor: '#3f3f3f',
      bodyBg: '#F4E9FF', bodyText: '#1e293b', highlightColor: '#DC2626', progressColor: '#9747FF'
    },
    iconSrc: require('../assets/icons/sent.png'),
  },

  // 2. היעד שלך נשלח
  {
    id: 'sent',
    addToBell: false,
    // Even though this isn't in the bell, we define a route just in case
    getRoute: (d) => d.yaadId ? `/targets/${d.yaadId}` : '/targets',

    header: { title: 'היעד שלך נשלח' },
    subtitle: (d) => `${d.rachelName || 'שם הרח"ל'} קיבל/ה את היעד שלך, בקרוב יעודכן סטטוס העבודה`,
    body: (d) => '',
    highlight: (d) => d.yaadName || 'שם היעד',
    colors: {
      headerBg: '#F8FAFC', titleColor: '#1e293b', subtitleColor: '#3f3f3f',
      bodyBg: '#F8FAFC', bodyText: '#334155', highlightColor: '#DC2626', progressColor: '#94A3B8'
    },
    iconSrc: require('../assets/icons/waiting.png'),
  },

  // 3. היעד שלך סורב
  {
    id: 'rejected',
    addToBell: true,
    getRoute: (d) => d.yaadId ? `/targets/${d.yaadId}` : '/targets',

    header: { title: 'היעד שלך סורב' },
    subtitle: (d) => `${d.rachelName || 'שם הרח"ל'} סירב/ה ליעד "${d.yaadName || 'שם היעד'}"`,
    body: (d) => '',
    highlight: (d) => d.yaadName || 'שם היעד',
    colors: {
      headerBg: '#FCECEC', titleColor: '#7A1F1F', subtitleColor: '#3f3f3f',
      bodyBg: '#FCECEC', bodyText: '#7F1D1D', highlightColor: '#DC2626', progressColor: '#EF4444'
    },
    iconSrc: require('../assets/icons/cancled.png'),
  },

  // 4. התחלנו עבודה
  {
    id: 'celebration',
    addToBell: true,
    getRoute: (d) => d.yaadId ? `/targets/${d.yaadId}` : '/targets',

    header: { title: 'התחלנו עבודה!' },
    subtitle: (d) => `היעד "${d.yaadName || 'שם היעד'}" נמצא בעבודה!`,
    body: (d) => '',
    highlight: (d) => d.yaadName || 'שם היעד',
    colors: {
      headerBg: '#FFF7E9', titleColor: '#7C4F00', subtitleColor: '#3f3f3f',
      bodyBg: '#FFF7E9', bodyText: '#78350F', highlightColor: '#DC2626', progressColor: '#F59E0B'
    },
    iconSrc: require('../assets/icons/working.png'),
  },

  // 5. בקשתך לשינוי הדרישה אושרה
  {
    id: 'approved',
    addToBell: true,
    getRoute: (d) => d.yaadId ? `/targets/${d.yaadId}` : '/targets',

    header: { title: 'בקשתך לשינוי הדרישה אושרה' },
    subtitle: (d) => `${d.rachelName || 'שם הרח"ל'} אישר/ה את שיני הדרישה ב"${d.yaadName || 'שם היעד'}"`,
    body: (d) => '',
    highlight: (d) => d.yaadName || 'שם היעד',
    colors: {
      headerBg: '#F6E2D4', titleColor: '#8A2E12', subtitleColor: '#3f3f3f',
      bodyBg: '#F6E2D4', bodyText: '#8A2E12', highlightColor: '#DC2626', progressColor: '#8A2E12'
    },
    iconSrc: require('../assets/icons/edited.png'),
  },

  // 6. תאריך קבלת התוצר השתנה
  {
    id: 'date-changed',
    addToBell: true,
    getRoute: (d) => d.yaadId ? `/targets/${d.yaadId}` : '/targets',

    header: { title: 'תאריך קבלת התוצר השתנה' },
    subtitle: (d) => `${d.rachelName || 'שם הרח"ל'} הקדים/ה את היעד "${d.yaadName || 'שם היעד'}" קדימה `,
    body: (d) => '',
    highlight: (d) => d.yaadName || 'שם היעד',
    colors: {
      headerBg: '#E6F6F4', titleColor: '#0F5C57', subtitleColor: '#000000',
      bodyBg: '#E6F6F4', bodyText: '#E6F6F4', highlightColor: '#DC2626', progressColor: '#26A69A'
    },
    iconSrc: require('../assets/icons/date.png'),
  },

  // 7. קיבלת תוצר
  {
    id: 'saved',
    addToBell: true,
    getRoute: (d) => d.yaadId ? `/targets/${d.yaadId}` : '/targets',

    header: { title: 'קיבלת תוצר!' },
    subtitle: (d) => `${d.rachelName || 'שם הרח"ל'} שלח/ה תוצר ליעד "${d.yaadName || 'שם היעד'}"!`,
    body: (d) => '',
    highlight: (d) => d.yaadName || 'שם היעד',
    colors: {
      headerBg: '#EAF9E6', titleColor: '#247B2B', subtitleColor: '#000000',
      bodyBg: '#EAF9E6', bodyText: '#EAF9E6', highlightColor: '#DC2626', progressColor: '#16A34A'
    },
    iconSrc: require('../assets/icons/done.png'),
  },

  // 8. היעד שלך הוקפא
  {
    id: 'frozen',
    addToBell: true,
    getRoute: (d) => d.yaadId ? `/targets/${d.yaadId}` : '/targets',

    header: { title: 'היעד שלך הוקפא' },
    subtitle: (d) => `${d.rachelName || 'שם הרח"ל'} הקפיא/ה את היעד "${d.yaadName || 'שם היעד'}"`,
    body: (d) => '',
    highlight: (d) => d.yaadName || 'שם היעד',
    colors: {
      headerBg: '#EAF4FF', titleColor: '#1E4F93', subtitleColor: '#000000',
      bodyBg: '#EAF4FF', bodyText: '#EAF4FF', highlightColor: '#DC2626', progressColor: '#3B82F6'
    },
    iconSrc: require('../assets/icons/frozen.png'),
  },

];

export default POPUP_TYPES;