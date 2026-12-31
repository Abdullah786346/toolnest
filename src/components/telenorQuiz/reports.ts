import {validateReports} from './model.ts'
export const OFFICIAL_APP='https://play.google.com/store/apps/details?id=com.telenor.pakistan.mytelenor'
export const reports=validateReports([
 {
  date:'2026-12-29',reviewedOn:'2026-12-29',confidence:'reported',
  answers:[
   {answer:'Stylus',clue:'Pen-shaped input for a touchscreen',reason:'A stylus lets you write or draw directly on a compatible screen.'},
   {answer:'Smartwatch',clue:'A connected device worn on the wrist',reason:'A smartwatch can display notifications and run supported apps.'},
   {answer:'Remote control',clue:'Handheld controller for operating a device at a distance',reason:'It sends commands to a compatible device without touching its controls.'},
   {answer:'Television',clue:'Screen-based appliance for watching programmes',reason:'A television displays moving pictures and usually plays sound.'},
   {answer:'Digital camera',clue:'A camera storing photographs electronically',reason:'It uses an image sensor and stores images as digital files.'}
  ],
  sources:[
   {label:'Telenor Quiz Today',url:'https://telenorsquiztoday.pk/',agrees:true},
   {label:'TelenorQuiz',url:'https://telenorquiz.com.pk/',agrees:true},
   {label:'Aaj Ka Quiz — 29 December',url:'https://aajkaquiz.pk/telenor-quiz/29-december-2026/',agrees:true},
   {label:'TeleAnswer Today — different reported set',url:'https://teleanswertoday.com.pk/',agrees:false}
  ]
 },
 {
  date:'2026-12-31',reviewedOn:'2026-12-31',confidence:'reported',
  answers:[
   {answer:'Printer',clue:'Device that puts a digital document onto paper',reason:'A printer produces physical copies of text or images.'},
   {answer:'Scanner',clue:'Device for turning paper documents into digital images',reason:'An optical scanner captures a page so it can be stored electronically.'},
   {answer:'External drive',clue:'Separate storage device connected to a computer',reason:'An external drive can store files and copies for backups.'},
   {answer:'USB hub',clue:'Accessory that expands one USB connection into several ports',reason:'A USB hub allows multiple compatible USB devices to share an upstream connection.'},
   {answer:'SIM card',clue:'Small mobile-network subscriber card',reason:'A SIM stores subscriber identity information used to access a compatible mobile network.'}
  ],
  sources:[
   {label:'Telenor Quiz Today — 31 December report',url:'https://telenorsquiztoday.pk/',agrees:true},
   {label:'TelenorQuiz — 31 December report',url:'https://telenorquiz.com.pk/',agrees:true},
   {label:'Aaj Ka Quiz — 31 December',url:'https://aajkaquiz.pk/telenor-quiz/31-december-2026/',agrees:true},
   {label:'TeleAnswer Today — different safety-themed set at review',url:'https://teleanswertoday.com.pk/',agrees:false},
   {label:'The IQ — different idioms set; earlier byline',url:'https://theiq.pk/telenor-daily-quiz-answers-today/',agrees:false},
   {label:'The Info — different capitals set; earlier byline',url:'https://theinfo.pk/my-telenor-test-your-skills-today/',agrees:false}
  ]
 },
 {
  date:'2027-01-01',reviewedOn:'2027-01-01',confidence:'reported',
  answers:[
   {answer:'Solar charger',clue:'Sun-powered battery charging equipment',reason:'Photovoltaic panels supply electrical energy for charging compatible batteries.'},
   {answer:'Electric fan',clue:'Motor-driven appliance for circulating room air',reason:'Its spinning blades create airflow.'},
   {answer:'Dashcam',clue:'In-car recording camera',reason:'A dashboard camera captures video of the journey, including the roadway ahead.'},
   {answer:'CCTV camera',clue:'Security video camera for observing premises',reason:'CCTV uses cameras to provide video to a monitoring or recording system. Published choices for this clue differ; match the words in your app.'},
   {answer:'E-reader',clue:'Portable screen designed for digital books',reason:'Many e-readers use electronic paper displays to present book text.'}
  ],
  sources:[
   {label:'Aaj Ka Quiz — 1 January report',url:'https://aajkaquiz.pk/',agrees:true},
   {label:'Telenor Quiz Today — 1 January report',url:'https://telenorquiztoday.com.pk/',agrees:true},
   {label:'Telenor Today Quiz — 1 January cards; header timestamp older',url:'https://telenortodayquiz.com.pk/',agrees:true},
   {label:'TeleAnswer Today — repeated safety-themed set at review',url:'https://teleanswertoday.com.pk/',agrees:false},
   {label:'The IQ — different idioms set repeated from earlier report',url:'https://theiq.pk/telenor-daily-quiz-answers-today/',agrees:false},
   {label:'The Info — different capitals set repeated from earlier report',url:'https://theinfo.pk/my-telenor-test-your-skills-today/',agrees:false}
  ]
 }
])
