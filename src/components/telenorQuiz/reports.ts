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
 }
])
