/* Hospital prep content shown in More → Hospital and birth.
   Checked items, notes and choices sync between phones; the lists themselves live here. */
window.HOSPITAL = {

  /* ---------------- Checklist ---------------- */
  checklist: [
    {id:'docs', title:'Documents and info', items:[
      ['ids','Both photo IDs (driver’s licenses)'],
      ['ins','Both insurance cards, plus a photo of the front and back on each phone'],
      ['prereg','Hospital pre-registration done', 'Usually around weeks 28–34. Saves paperwork at admission.'],
      ['ssn','Both Social Security numbers known (not the cards)', 'Needed for the birth record worksheet and to request Xander’s SSN.'],
      ['name','Baby’s full legal name decided and spelled out', 'Write it exactly as it should appear. The birth certificate prints what’s on the worksheet.'],
      ['prefs','Birth preferences filled in (tab in this section)', 'Copy them and bring a printed page for the nurse.'],
      ['meds','List of Christina’s medications, allergies and blood type'],
      ['ped','Pediatrician chosen, with their name and phone saved below', 'The hospital will ask who will see the baby after discharge.'],
      ['cord','Cord blood banking decision made', 'If banking privately, the kit must come with you.']
    ]},
    {id:'christina', title:'Bag for Christina', items:[
      ['robe','Robe and non-slip socks or slippers'],
      ['nursebra','2 nursing bras or tanks'],
      ['pjs','Comfortable button-front pajamas'],
      ['undies','Postpartum underwear (Always Discreet) and a few dark old pairs'],
      ['recovery','Favorite recovery items from the postpartum guide', 'Peri bottle, Dermoplast (light blue cap), witch hazel liners and foam. The hospital supplies some, but these are hers.'],
      ['nipple','Nipple butter and lanolin'],
      ['pillow','Her own pillow, in a bright pillowcase so it doesn’t get mixed with hospital linens'],
      ['toiletries','Toiletries: toothbrush, dry shampoo, hair ties, lip balm, face wipes, glasses or contacts'],
      ['going','Loose going-home outfit (she’ll still look about 6 months pregnant)'],
      ['snacks','Snacks and a big water bottle with a bendy straw'],
      ['comfort','Comfort items for labor: playlist, speaker, massage ball, eye mask']
    ]},
    {id:'viet', title:'Bag for Viet', items:[
      ['clothes','2 changes of clothes, layers, swimsuit or shorts for the shower if she wants support'],
      ['vtoilet','Toiletries and any meds'],
      ['vpillow','Pillow and a light blanket (hospital couches are rough)'],
      ['chargers','Long phone chargers (10 ft) and a power bank for both phones'],
      ['food','Snacks, caffeine and cash or card for the cafeteria and parking'],
      ['notes','This app, logged in on your phone with the PIN'],
      ['camera','Camera or phone storage cleared for photos']
    ]},
    {id:'baby', title:'For Xander', items:[
      ['carseat','Infant car seat installed and inspected', 'The hospital won’t discharge you without it. Practice buckling with a doll or stuffed animal.'],
      ['home','Going-home outfit in newborn AND 0–3 month sizes, plus a hat'],
      ['swaddle','Swaddle or receiving blanket, and a warm car-seat cover (no bulky snowsuit under the straps)'],
      ['mittens','Scratch mittens and socks'],
      ['diapers','A few newborn diapers and the Motherlove balm', 'The hospital usually provides diapers and wipes.'],
      ['burp','2 burp cloths']
    ]},
    {id:'ready', title:'Ready at home', items:[
      ['bagcar','Bags packed and in the car or by the door from week 36'],
      ['route','Route to the hospital planned, including which entrance and where to park at night'],
      ['ldnum','Labor and delivery number saved in the app (More → About you)'],
      ['backup','Backup plan for pets or house, and who to call first'],
      ['bassinet','Bassinet set up, first-week supplies stocked'],
      ['freezer','Freezer meals ready'],
      ['announce','Who gets told, and when. Decide together before you’re in the moment']
    ]}
  ],

  /* ---------------- Birth preferences ---------------- */
  prefs: [
    {section:'Labor', items:[
      ['pain','Pain relief', ['Epidural when ready','Try without first, open to epidural','Unmedicated if possible','Decide in the moment']],
      ['move','Moving during labor', ['Free to move, ball, shower','Whatever is easiest','No preference']],
      ['monitor','Monitoring', ['Intermittent if safe','Wireless if available','Continuous is fine']],
      ['students','Students or residents in the room', ['OK','Ask us first','Please no']],
      ['coach','Pushing', ['Let her body lead','Coached pushing','Decide in the moment']]
    ]},
    {section:'Right after birth', items:[
      ['skin','Skin-to-skin right away', ['Yes, as long as possible','Yes, after a quick wipe','Up to how she feels']],
      ['clamp','Cord clamping', ['Delayed, at least 1 minute','Delayed until it stops pulsing','Doctor’s call']],
      ['cutcord','Who cuts the cord', ['Viet','Doctor','Decide in the moment']],
      ['bath','Baby’s first bath', ['Delay at least 24 hours','Delay at least 12 hours','Hospital’s routine']],
      ['photos','Photos and video of the birth', ['Yes','Only after baby is out','No']]
    ]},
    {section:'Newborn care', items:[
      ['vitk','Vitamin K shot', ['Yes','Discuss first']],
      ['eyes','Eye ointment (erythromycin)', ['Yes','Discuss first']],
      ['hepb','Hepatitis B vaccine before discharge', ['Yes','Discuss first']],
      ['screen','Newborn screening (heel stick), hearing and heart (CCHD) screen', ['Yes','Discuss first']],
      ['feed','Feeding plan', ['Breastfeed only','Breastfeed, formula if needed','Formula','Combination']],
      ['paci','Pacifier', ['OK','Not until feeding is going well','Ask us first']],
      ['formula','Formula supplementation', ['Only if medically needed, ask us first','OK if baby needs it','Planned']],
      ['lc','Lactation consultant', ['Yes, as early as possible','If we ask']],
      ['circ','Circumcision', ['Yes','No','Still deciding']],
      ['room','Rooming in', ['Baby stays with us','Nursery for a few hours so she can sleep','Decide each night']]
    ]},
    {section:'Visitors and privacy', items:[
      ['visitors','Visitors at the hospital', ['None, just us','Immediate family only after we say so','Open']],
      ['social','Sharing on social media', ['Not until we post first','OK']]
    ]}
  ],

  /* ---------------- Paperwork timeline ----------------
     Based on "Hospital & Postpartum Admin Checklist v3", with Minnesota details added. */
  paperwork: [
    {id:'before', title:'Before the hospital: pack the birth folder', when:'Weeks 35–36', steps:[
      ['Photo IDs and insurance cards','Driver’s licenses or IDs for both parents, and physical and digital copies of the insurance cards.'],
      ['Pre-registration and birth preferences','The pre-admission confirmation, OB or midwife contact info, and the 1-page birth preferences sheet (Preferences tab → Copy).'],
      ['Pediatrician contact info','Clinic name, phone number and chosen doctor’s name for the hospital intake forms. Save them on the Preferences tab.'],
      ['Short-term disability and FMLA paperwork','Any employer leave forms that need an attending provider’s signature before discharge.'],
      ['An empty plastic folder or accordion file','A dedicated sleeve to keep every discharge and newborn record safe on the way home.']
    ]},
    {id:'hospital', title:'At the hospital: before and during discharge', when:'Birth to discharge', steps:[
      ['Birth record worksheet and SSN','Fill out the Minnesota “Worksheet for creating your child’s birth record” together, slowly. Check every letter of Xander’s name and your names and dates of birth. Check “Yes” to request his Social Security number (you’ll need both your SSNs). Married, so Viet is on the record automatically. Take a photo of the worksheet before handing it in.'],
      ['Newborn medical and vaccine records','Ask for his official discharge summary, hearing and metabolic (heel stick) screening results, and immunization record with the hepatitis B lot number and date.'],
      ['Hospital proof of birth or crib card','Ask for an official proof-of-birth letter or discharge paper. You can use it right away to start insurance enrollment.'],
      ['Book the first pediatrician visit','Call from the hospital, or right at discharge, for his 48–72 hour newborn weight check. Save the date in Quick-fill above.'],
      ['Leave forms signed','Get any FMLA, short-term disability or paid leave forms signed by the OB or hospital team before you leave.']
    ]},
    {id:'wk1', title:'Weeks 1–2: immediate admin', when:'Weeks 1–2', steps:[
      ['Add Xander to health insurance (strict 30-day window)','Tell RealPage HR or the insurer in the first 1–2 weeks. Employer plans have a 30-day HIPAA deadline (60 days for ACA plans). Send the hospital proof of birth now and the SSN later; coverage dates back to birth.'],
      ['48–72 hour pediatrician checkup','Bring the hospital discharge summary and newborn immunization record so the clinic adds them to his permanent chart.'],
      ['Leave and disability claims','Upload the signed hospital forms to your employer’s leave administrator or paidleave.mn.gov. Each of you can take up to 12 weeks of bonding leave in the first year; Christina can also take medical leave for recovery, up to 20 weeks combined. Your employer may use an equivalent private plan instead.']
    ]},
    {id:'wk2', title:'Weeks 2–6: vital records, medical records and billing', when:'Weeks 2–6', steps:[
      ['Order 3 certified birth certificates','In Minnesota the hospital registers the birth within 5 days, and you order copies yourself. Order all 3 at the same time: $26 for the first and $19 for each extra, $64 total (ordered separately later, each is $26). Fastest is in person at a Hennepin County service center with photo ID; most copies print while you wait. Or use the parent notice the county mails you, which also lets you check the record for errors. One certificate goes with the passport application.'],
      ['Watch for his Social Security card','Usually arrives in 2–6 weeks. When it does, add his SSN to your HR and insurance portals.'],
      ['Request complete L&D and newborn medical records (HIPAA)','Wait 2–4 weeks for charts to finalize, then send two requests to Health Information Management (HIM) for electronic copies. Christina’s chart: continuous fetal monitoring (EFM) strips, nursing flowsheets, anesthesia and operative notes, placenta pathology report. Xander’s chart: delivery summary and Apgar scores, umbilical cord blood gas labs, nursery or NICU flowsheets.'],
      ['Itemized hospital bills','After the insurance Explanation of Benefits (EOB) arrives, call hospital billing or check the portal for a “fully itemized statement with CPT/HCPCS codes.” Check it for duplicate charges before paying.'],
      ['Christina’s postpartum visits','A check-in within 3 weeks and a full visit by 12 weeks.']
    ]},
    {id:'passport', title:'Months 2–10: infant U.S. passport', when:'Before his first birthday', steps:[
      ['Gather passport documents','Form DS-11, 1 certified birth certificate, a passport photo, and valid photo IDs (plus photocopies) for both parents.'],
      ['Book an in-person acceptance appointment','A post office or passport acceptance facility. Both parents and the baby must appear in person. A child’s passport is valid for 5 years.']
    ]}
  ],

  /* ---------------- Advocacy ---------------- */
  advocacy: [
    {kind:'steps', title:'Before you say yes to anything', sub:'Use BRAIN for any intervention that isn’t an emergency', steps:[
      ['Benefits','What is this supposed to help with?'],
      ['Risks','What are the risks for Christina and the baby?'],
      ['Alternatives','What else could we try?'],
      ['Intuition','How do we feel about it?'],
      ['Nothing','What happens if we wait, say 30 or 60 minutes?'],
      ['Then ask for a moment','“Can we have a few minutes to talk about this?” is always OK when it isn’t an emergency.']
    ]},
    {kind:'steps', title:'Phrases that work', steps:[
      ['To slow things down','“Is this urgent, or do we have time to think?”'],
      ['To get clarity','“What would you recommend if this were your partner?”'],
      ['When something feels off','“I’m worried about ___. What are we watching for, and when will you check again?”'],
      ['When pain is not being managed','“Her pain is a __ out of 10 and not improving. What are her options right now?”'],
      ['When you aren’t being heard','“I’d like to speak with the charge nurse.” If it continues: “Please connect us with patient relations.”'],
      ['To document','“Can you note in her chart that we asked about this?”']
    ]},
    {kind:'steps', title:'Viet’s job in the room', steps:[
      ['Be the memory','Write down names, times and what was said in Class notes or the Notes box on the Log tab. Tired people forget.'],
      ['Be the gatekeeper','Handle visitors, phone calls and family updates so Christina doesn’t have to.'],
      ['Protect her sleep','Ask nurses to cluster checks when possible. Take the baby for a while so she can rest.'],
      ['Speak up for the plan','Know her birth preferences by heart, and remind staff of them kindly.'],
      ['Keep her fed and hydrated','Water, snacks after birth, and the cafeteria hours.'],
      ['Get the help you’re entitled to','Ask for the lactation consultant early, and again before discharge if feeding is hard.']
    ]},
    {kind:'note', tone:'flag', title:'After birth: call or get help right away', text:'For Christina: soaking more than one pad an hour, large clots, fever of 100.4°F or higher, a severe headache or vision changes (postpartum preeclampsia can happen up to 6 weeks after birth), chest pain or trouble breathing, one leg swollen or painful, or thoughts of harming herself or the baby. Call 911 in an emergency, or call or text 988 to talk to someone right away.'},
    {kind:'note', tone:'flag', title:'For Xander: call the pediatrician', text:'A rectal temperature of 100.4°F or higher, yellow skin or eyes spreading below the face, fewer wet diapers than the daily benchmarks in Baby care, not waking to feed, trouble breathing, or blue or gray lips.'},
    {kind:'steps', title:'Before discharge, ask', steps:[
      ['“What warning signs should send us back?”','For both of them, in writing.'],
      ['“When is the pediatrician visit, and is it booked?”',''],
      ['“Has the newborn screening, hearing test and heart screen been done? Bilirubin level?”',''],
      ['“Who do we call at night?”','Save the number in the app.'],
      ['“Can we see lactation once more?”',''],
      ['“Can we have copies of the discharge summaries?”','']
    ]},
    {kind:'note', tone:'info', title:'Your rights', text:'You have the right to understand any test, medicine or procedure before agreeing to it, to ask questions, to ask for a second opinion, and to say no. Hospitals have a patient relations or patient advocate office for concerns you can’t resolve with the care team.'}
  ]
};
