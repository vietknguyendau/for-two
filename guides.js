/* Care guides shown in More → Guides.
   Source: "Baby Skincare, Diaper & Daily Care Protocol v13" and
   "Postpartum Recovery & Lactation Protocol v8". Edit text here to update the app.
   Section kinds: products (reference cards), steps (numbered routine), note (callout). */
window.GUIDES = [
{
  id: 'baby',
  title: 'Baby care',
  subtitle: 'Products, diaper and skin care, bathing, cord care and feeding rhythms',
  icon: '🍼',
  sections: [
    {kind:'products', title:'Product reference', items:[
      {cat:'Bath and grooming', name:'Pipette Baby Shampoo + Wash (fragrance-free)', when:'Bath time: sponge baths until the cord falls off, then tub baths 2–3 times a week', what:'EWG-Verified, tear-free, sulfate-free 2-in-1 hair and body cleanser with sugarcane squalane', how:'Pump onto a wet washcloth or hands, lather gently from head to toe (keeping the umbilical cord stump dry until it detaches), and rinse thoroughly with warm water.'},
      {cat:'Bath and grooming', name:'Frida Baby Electric Nail File', when:'Every 3–5 days, best while baby is drowsy or asleep', what:'Gentle rotary nail buffer with age-graded cushioned filing pads', how:'Attach the newborn-stage cushioned pad (pink, ultra-fine), power on low speed, and lightly buff sharp nail edges smooth without nicking tender skin.'},
      {cat:'Congestion and first aid', name:'Baby Saline Nasal Drops', when:'Before feeds or bedtime whenever nasal passages sound stuffy', what:'Sterile, drug-free isotonic salt-and-water solution', how:'Place 1–2 drops into each nostril with baby lying on their back to loosen dried mucus and milk congestion. Wait 30 seconds before suctioning.'},
      {cat:'Congestion and first aid', name:'Frida Baby NoseFrida Nasal Aspirator', when:'Right after saline drops when baby is congested', what:'Doctor-invented manual suction nasal aspirator with disposable hygiene filters', how:'Insert a fresh hygiene filter. Place the large tube gently against the outside of the nostril (not inside) to create a seal, and use the red mouthpiece to draw mucus out. Wash the tube with warm soapy water after use.'},
      {cat:'Congestion and first aid', name:'Pipette Skin Rescue Spray', when:'First step on active red rashes, skin folds, scratches or drool rash', what:'No-sting antimicrobial hypochlorous acid (HOCl) mist', how:'Shake well and mist a light, even layer directly onto irritated, chafed or red skin (diaper area, neck folds, cheeks, scrapes). Let it air-dry completely before applying balms or creams.'},
      {cat:'Daily supplements', name:'Mommy’s Bliss Organic Baby Vitamin D Drops', when:'Once daily starting in the first days of life (400 IU)', what:'NSF-Certified, USDA Organic single-drop liquid vitamin D3 (400 IU per drop)', how:'Place 1 drop onto your nipple right before nursing (or onto a clean finger or pacifier) once a day to support bone and immune development.'},
      {cat:'Diaper care: daily prevention', name:'Motherlove Diaper Balm', when:'Every daytime diaper change and right after bath time', what:'Zinc-free, petroleum-free USDA organic herbal salve (olive oil, beeswax, calendula, Oregon grape root, myrrh, yarrow)', how:'Smooth a paper-thin layer onto 100% dry skin to repel wetness, prevent yeast or bacterial irritation, and help sticky newborn meconium slide off. Cloth-diaper safe.'},
      {cat:'Diaper care: overnight / heavy barrier', name:'Babo Botanicals Sensitive Diaper Rash Cream (fragrance-free)', when:'Overnight stretches, prolonged wet diapers or stubborn diaper rash', what:'Thick, EWG-Verified 25% non-nano zinc oxide barrier cream with organic shea butter, coconut oil and calendula', how:'Apply a generous, even layer onto clean, completely dry skin before long sleep stretches or when treating active chafing, to create a dense waterproof seal.'},
      {cat:'Diaper care: active rash / touch-free', name:'Babo Botanicals Sensitive Spray Diaper Rash Cream', when:'Active red diaper rash when touching sore skin hurts, or diaper bag use', what:'Touch-free zinc oxide barrier spray with shea butter, aloe and calendula', how:'Shake well. Hold 4–6 inches from clean, completely dry skin and spray a thin, even white layer to seal out wetness without rubbing tender skin.'},
      {cat:'Face and body: daily hydration', name:'Pipette Baby Lotion (fragrance-free)', when:'Daily after bath time and whenever healthy skin needs moisture', what:'Lightweight, fast-absorbing lotion with sugarcane squalane, ceramides and pomegranate sterols', how:'Smooth from head to toe on clean, slightly damp skin after baths. Safe for newborn face and body.'},
      {cat:'Face and body: targeted flare-ups', name:'Tubby Todd All Over Ointment', when:'Spot-treating dry cheeks, drool chin, cradle cap or eczema patches', what:'Thick plant-based barrier cream with 1% colloidal oatmeal and jojoba esters', how:'Warm a small dab between fingers and massage onto dry cheeks, chapped chin, rough elbows and knees, or eczema flare-ups. Can be layered over Pipette lotion.'},
      {cat:'Medicine cabinet', name:'Digital Baby Thermometer', when:'Any time baby feels warm, is unusually fussy, or seems lethargic', what:'Fast-read digital thermometer for rectal or underarm checks', how:'Under 3 months, take a rectal temperature (lightly lubricate the tip with Motherlove balm or ointment) for the most accurate reading. Call your pediatrician right away for a rectal temperature of 100.4°F (38°C) or higher.', flag:true},
      {cat:'Medicine cabinet', name:'Little Remedies / Infants’ Mylicon Gas Relief Drops (dye-free)', when:'As needed after feeds or at bedtime for trapped gas or tummy fussiness', what:'Dye-free, alcohol-free, saccharin-free liquid simethicone (20 mg / 0.3 mL)', how:'Shake well. Use the enclosed syringe to give 0.3 mL (infants under 2 years / under 24 lb) slowly toward the inside of baby’s cheek after feeds or at bedtime, up to 12 doses in 24 hours. Follow the product label.'},
      {cat:'Medicine cabinet', name:'Genexa Infants’ Pain & Fever (acetaminophen)', when:'Only as directed by your pediatrician (fever or post-vaccine discomfort)', what:'Dye-free liquid acetaminophen (160 mg / 5 mL)', how:'Never give fever reducers to a baby under 3 months without calling your pediatrician first, because medicine can mask an early infection. Once cleared, dose strictly by baby’s current weight using the enclosed syringe.', flag:true}
    ]},
    {kind:'steps', title:'Everyday daytime diaper change', sub:'Healthy skin or newborn meconium', steps:[
      ['Wipe and dry','Clean gently with water wipes or a damp cloth. Pat completely dry with a soft burp cloth, or fan dry for 10 seconds.'],
      ['Thin salve barrier (Motherlove)','Smooth a pea-sized coat of Motherlove Diaper Balm (clean finger or silicone spatula) over the bottom and skin creases. In the first few days this also keeps sticky meconium from clinging.']
    ]},
    {kind:'steps', title:'Red bottom, diaper rash or overnight', steps:[
      ['Clean and calm (Pipette spray)','After wiping clean, mist Pipette Skin Rescue Spray across the red or irritated skin.'],
      ['Air dry completely','Wait 15–20 seconds until skin is 100% dry to the touch. Never trap moisture under a zinc cream.'],
      ['Seal with zinc (Babo cream or spray)','Overnight or stubborn redness: a thick layer of Babo Sensitive Diaper Rash Cream. Sore, tender rashes or on the go: shake and mist Babo Sensitive Spray instead.']
    ]},
    {kind:'steps', title:'Dry cheeks, drool rash and eczema', steps:[
      ['Calm and prep folds (optional)','If neck folds are red from milk or cheeks are raw from drool, mist with Pipette Skin Rescue Spray and let it air-dry.'],
      ['Seal dry spots (Tubby Todd)','Spot-treat elbows, knees, chapped cheeks, drool chin or eczema with a thin layer of Tubby Todd All Over Ointment. Can go over Pipette lotion in dry weather.']
    ]},
    {kind:'steps', title:'Vitamin D, stuffy nose, gas and nails', steps:[
      ['Daily vitamin D','1 drop (400 IU) on the nipple right before a daytime nursing session, or on a clean finger.'],
      ['Stuffy nose','1–2 saline drops in each nostril, wait 30 seconds, then NoseFrida against the outside of the nostril and suction before feeding.'],
      ['Trapped gas','If baby squirms, pulls legs up or grunts after eating, give 0.3 mL gas drops slowly toward the inside of the cheek with the enclosed syringe.'],
      ['Nails','Every 3–5 days while baby is deeply asleep, lightly buff sharp edges with the newborn ultra-fine pad.']
    ]},
    {kind:'note', tone:'flag', title:'Layering and newborn safety rules', text:'Always let Pipette Skin Rescue Spray dry completely before Motherlove balm, Babo zinc, Pipette lotion or Tubby Todd. Under 3 months, check a rectal temperature and call your pediatrician BEFORE giving acetaminophen for a fever of 100.4°F (38°C) or higher.'},
    {kind:'steps', title:'Sponge bath (cord stump still attached)', sub:'First 1–3 weeks. Keep the stump clean and dry; don’t submerge baby.', steps:[
      ['Prep and warm the room','Room at 72–75°F. Lay out a hooded towel, clean diaper, Motherlove balm, Pipette lotion, two washcloths (1 plain water for rinsing, 2 soapy), a dry covering towel, and a bowl of warm water tested with your wrist or elbow.'],
      ['Keep baby wrapped','Lay baby on a padded mat or towel. Keep a dry towel over the parts you aren’t washing.'],
      ['Face and head first (plain water)','Washcloth 1, plain water. Wipe each eye from the inner corner outward with a clean section of cloth, then face, ears and neck folds. A tiny drop of Pipette wash on washcloth 2 for the scalp, then rinse with washcloth 1.'],
      ['Torso, arms and legs (avoid the cord)','Lather Pipette wash on washcloth 2 and clean chest, back, arms, hands and legs, working around the cord stump without soaking it. Wipe soap away with washcloth 1.'],
      ['Diaper area last','Unfasten the diaper, clean the bottom and groin creases with fresh warm water and mild wash, then rinse.'],
      ['Pat dry and protect','Pat completely dry, especially neck, armpit and thigh creases. Leave the stump open to air for a minute, fold the diaper waistband below it, apply Pipette lotion to dry skin and Motherlove balm on the bottom.']
    ]},
    {kind:'steps', title:'Tub bath (after the cord falls off and heals)', sub:'2–3 times a week, once the belly button is dry with no oozing or raw scab.', steps:[
      ['Everything within arm’s reach','Never leave baby unattended, even for a second. Tub on a sturdy surface; towel, diaper, balm, lotion and clothes right next to you.'],
      ['Fill and test water (2–3 inches)','Enough to cover legs and hips. Test with your inner wrist or elbow: about body temperature (98–100°F), warm but never hot.'],
      ['Support head and lower slowly','One hand and forearm behind head, neck and shoulders, the other under the bottom. Lower feet-first and keep your arm under head and shoulders the whole bath.'],
      ['Wash top to bottom','Plain wet cloth for eyes and face first. A small pump of Pipette wash over scalp, neck creases, underarms, belly button, legs, and diaper area last. Rinse with cupped warm water.'],
      ['Lift, wrap and moisturize','Lift securely with both hands (wet babies are slippery), wrap in a warm hooded towel, pat every fold dry. Within 3 minutes, while skin is still slightly damp, apply Pipette lotion and Motherlove balm before dressing.']
    ]},
    {kind:'note', tone:'info', title:'Umbilical cord quick reference', text:'The stump dries, darkens (yellow-brown to black) and falls off within 1–3 weeks. Keep it dry with plain air only, no rubbing alcohol or ointments. A tiny drop of dried blood when it detaches is normal. Call your pediatrician for spreading redness or swelling, pus, a foul odor, or active bleeding.'},
    {kind:'steps', title:'Feeding rhythm (weeks 1–4)', steps:[
      ['8–12 feeds in 24 hours','Every 2–3 hours around the clock, timed from the start of one feed to the start of the next. Usually 10–20 minutes per breast, until baby’s hands relax and they release on their own.'],
      ['Wake to feed until back at birth weight','Until the pediatrician confirms it (usually by 10–14 days), wake baby if they sleep past 3 hours during the day or 4 hours at night. After that, let baby sleep longer at night.'],
      ['Feed before crying','Early cues: stirring, opening mouth, rooting (best time to latch). Active cues: hand to mouth, sucking fingers. Late cues: crying, red face. Calm with skin-to-skin or a clean finger to suck for 30 seconds before latching.'],
      ['Short daytime wake windows (35–60 min)','Including the feed. Brief tummy time, eye contact and daylight help set the body clock.'],
      ['Burp and upright time','Burp when switching breasts and at the end of every feed, upright on your lap or shoulder, patting upward for 1–2 minutes. Hold upright 10–15 minutes after daytime feeds if baby tends to spit up.']
    ]},
    {kind:'steps', title:'Nighttime feed and back to sleep', steps:[
      ['Check the diaper first','Dim warm light, no talking or stimulating eye contact. Lightly wet (protected by bedtime zinc): leave it. Poopy or soaked: change before feeding, or between sides if baby needs a nudge to wake.'],
      ['Feed and burp quietly','Keep baby swaddled unless too sleepy to finish. Burp 1–2 minutes.'],
      ['Straight back to sleep','Lay baby back in the bassinet. No 15-minute upright hold at night unless baby often spits up lying flat, arches with reflux discomfort, or had a big, fast gulping feed.']
    ]},
    {kind:'note', tone:'info', title:'Daily diaper output benchmarks', text:'Day 1: 1 wet, 1–2 black meconium stools. Day 2: 2 wet, 2–3 dark green or brown. Day 3: 3+ wet, 3+ greenish-yellow. Day 4: 4+ wet, 3–4 yellow seedy. Day 5 on: 6+ heavy wet diapers and 3–4+ yellow seedy stools every 24 hours.'}
  ]
},
{
  id: 'postpartum',
  title: 'Postpartum recovery',
  subtitle: 'Recovery products, bathroom routine, nursing and pumping',
  icon: '🌷',
  sections: [
    {kind:'products', title:'Product reference', items:[
      {cat:'Abdominal support', name:'Frida Mom Postpartum Belly Binder', when:'Days 1–3 onward when standing or walking', what:'Adjustable core compression wrap', how:'Wrap snugly around hips and lower abdomen when out of bed to stabilize loose core muscles and support the lower back. Loosen or remove for long sitting or sleep.'},
      {cat:'Digestive support', name:'MiraLAX (polyethylene glycol 3350)', when:'Days 1 to 14+ (until bowel movements pass easily)', what:'Single-ingredient, dye-free osmotic stool softener (breastfeeding-compatible)', how:'Mix 1 capful (17 g) into a full 8 oz glass of water or juice once daily starting on day 1. Works over 24–72 hours to prevent straining against stitches.'},
      {cat:'Nipple and breast care', name:'Earth Mama Nipple Butter', when:'Daily after nursing and before pumping (1 month+)', what:'Organic, plant-based, lanolin-free herbal balm', how:'A pea-sized amount on nipples after feeds, or inside pump flange tunnels at 1 month+ to prevent friction. Safe for baby; no need to wash off.'},
      {cat:'Nipple and breast care', name:'Lansinoh Lanolin Nipple Cream', when:'As needed for severely cracked, bleeding or raw skin', what:'100% pure medical-grade lanolin', how:'Warm a tiny dab between clean fingertips, then smooth over damaged skin as a moisture barrier.'},
      {cat:'Perineal cleansing', name:'Frida Mom Upside Down Peri Bottle', when:'Every bathroom trip from day 1 through weeks 2–3+', what:'Perineal wash bottle with angled spray neck', how:'Fill with warm water. Spray upward continuously while urinating to dilute urine and prevent stinging, then rinse clean. Pat dry with soft tissue; never wipe.'},
      {cat:'Perineal recovery', name:'Frida Mom Instant Ice Maxi Pack', when:'First 24–72 hours', what:'Crack-and-shake instant cold absorbent pad', how:'Crack and shake to activate, peel the adhesive, and place in underwear for 20 minutes at a time to reduce swelling and bruising.'},
      {cat:'Perineal recovery', name:'Always Discreet Postpartum Underwear', when:'Days 1 to 7–10 (heavy bleeding)', what:'All-in-one absorbent disposable underwear', how:'Your base layer. Catches heavy lochia and holds cold packs and witch hazel liners in place.'},
      {cat:'Perineal recovery', name:'Frida Mom Witch Hazel Liners', when:'Days 1 to 14+', what:'Full-length medicated cooling witch hazel strips', how:'Lay one full strip flat on top of the ice pack or underwear gusset for cooling coverage across the whole perineum.'},
      {cat:'Perineal recovery', name:'Dermoplast Spray (light blue cap)', when:'Days 1 to 14+, after every bathroom visit', what:'Pain-relieving spray (20% benzocaine + aloe)', how:'Shake well. Hold 6–8 inches away and spray a 2–3 second mist over the perineal and rectal area after cleansing. Use the light blue cap, not the red antibacterial can.', flag:true},
      {cat:'Perineal recovery', name:'Frida Mom Witch Hazel Foam', when:'Days 2 to 14+', what:'Medicated cooling witch hazel foam with chamomile', how:'Pump 1–2 dollops onto the witch hazel liner or pad before pulling up underwear.'},
      {cat:'Perineal recovery', name:'Auden Maternity Cotton Hipster Underwear', when:'Week 2 onward, once bleeding is light to moderate', what:'Breathable cotton/spandex under-the-belly briefs', how:'Switch to these with winged cotton pads once you no longer need the disposable underwear.'},
      {cat:'Perineal recovery', name:'Organic cotton regular daytime pads (~45–60)', when:'Weeks 2 to 4+ (daytime)', what:'Chlorine-free organic cotton pads with wings (e.g. L. Ultra Thin Regular or The Honey Pot Non-Herbal Regular)', how:'Change every 3–4 hours: about 4–5 a day in week 2, 3–4 in week 3, 1–2 in week 4. If buying The Honey Pot, get the NON-HERBAL box.'},
      {cat:'Perineal recovery', name:'Organic cotton overnight pads (~12–20)', when:'Weeks 2 to 3+ (bedtime)', what:'Extra-long, wide-back cotton pads with wings (e.g. The Honey Pot Non-Herbal Overnight or L. Maxi Overnight)', how:'One at bedtime during weeks 2–3 for front-to-back protection while sleeping.'},
      {cat:'Perineal recovery', name:'Earth Mama Perineal Spray', when:'Weeks 2 to 4+, as raw stinging fades', what:'Touch-free herbal mist (witch hazel, cucumber, lavender, mint)', how:'Hold upside down and spritz 2–3 times onto healing tissue and stitches to relieve itching.'},
      {cat:'Pumping', name:'Boon Trove Silicone Pump', when:'1 month postpartum onward, on the opposite breast while nursing', what:'Passive in-bra silicone milk collector', how:'Squeeze the bulb, tuck inside the nursing bra on the non-nursing side, and release for gentle suction to catch letdown milk.'},
      {cat:'Pumping', name:'Spectra S1 Plus Breast Pump', when:'1 month postpartum onward (main home pump)', what:'Hospital-grade double electric closed-system pump', how:'Massage mode (cycle 70, level 2–3) for 1.5–2 minutes to trigger letdown, then expression mode (cycle 54 down to 46, level 4–6) for 15–20 minutes. Lubricate flanges with Earth Mama butter.'},
      {cat:'Pumping', name:'Eufy S1 Wearable Breast Pump', when:'1 month postpartum onward (hands-free sessions)', what:'Cordless, hands-free wearable pump', how:'A thin trace of Earth Mama butter on the silicone inserts. Wear in a supportive nursing bra that holds them snug without crushing.'},
      {cat:'Thermal therapy', name:'Lansinoh Hot Therapy Packs', when:'3–5 minutes before nursing or pumping (1 month+)', what:'Reusable microwavable gel bead packs', how:'Heat per package directions, place in the fabric sleeves, and drape over breasts to encourage letdown and soften engorged tissue.'},
      {cat:'Thermal therapy', name:'Lansinoh Cold Therapy Packs', when:'Right after nursing or pumping (1 month+)', what:'Reusable freezable gel bead packs', how:'Chill in the freezer. Apply for 10–15 minutes after feeding or pumping to ease engorgement and inflammation.'}
    ]},
    {kind:'steps', title:'Bathroom routine, phase 1: heavy bleeding', sub:'Days 1 to about 7–10. Manage bleeding, reduce swelling, numb fresh stitches.', steps:[
      ['Undress and discard','Step out of the used disposable underwear and throw away the whole bundle. Don’t try to save used liners.'],
      ['Dilute and cleanse (peri bottle)','Fill with lukewarm water. Spray upward across the perineum while urinating to stop stinging, and keep spraying after to rinse clean.'],
      ['Pat dry','Gently pat with soft tissue or clean wipes. Never wipe or drag paper across stitches.'],
      ['Numb (Dermoplast, light blue cap)','Shake well, hold 6–8 inches away, and spray a 2–3 second mist over the perineal and rectal area.'],
      ['Build the recovery stack','Fresh disposable underwear. Inside: an activated Frida ice maxi pack (first 48–72 hours), one full-length witch hazel liner laid flat on top, then 1–2 dollops of witch hazel foam on the liner.'],
      ['Pull up and wash hands','']
    ]},
    {kind:'steps', title:'Bathroom routine, phase 2: light flow and healing', sub:'Week 2 until fully cleared. Plan on ~45–60 daytime pads and ~12–20 overnight pads.', steps:[
      ['Cleanse and rinse','Keep using the peri bottle with warm water after every bathroom visit until bleeding stops and stitches dissolve.'],
      ['Pat dry','Pat thoroughly dry with soft tissue.'],
      ['Soothe (Earth Mama spray)','2–3 spritzes of Earth Mama Perineal Spray to calm itching from healing stitches.'],
      ['Switch underwear and pads','Auden cotton hipsters with a winged organic cotton pad: about 4–5 a day in week 2, 3–4 in week 3, 1–2 in week 4. An overnight pad at bedtime. Stop the disposable underwear once bleeding lightens.']
    ]},
    {kind:'note', tone:'flag', title:'Critical safety check', text:'Make sure the Dermoplast can has the LIGHT BLUE cap (pain and itch, 20% benzocaine + aloe). Don’t use the red antibacterial can, which stings. If buying The Honey Pot pads, get the NON-HERBAL box so mint oils don’t sting healing tissue.'},
    {kind:'steps', title:'Nursing routine', steps:[
      ['Hydrate and set up','A 32 oz tumbler of ice water. Supportive glider or recliner, pillows under elbows and lower back, shoulders relaxed.'],
      ['Prepare breast if engorged','If breasts feel hard, a hot pack for 3 minutes, or gentle reverse pressure softening around the areola so baby can latch deeply.'],
      ['Align baby (flipple technique)','Tummy to tummy, chin against the breast, nose opposite the nipple so baby tilts their head slightly back.'],
      ['Deep latch','Wait for a wide yawn. Bring baby on lower-jaw first, lower lip well below the areola, nipple angled toward the roof of the mouth.'],
      ['Catch the other side (1 month+)','Once supply is established, squeeze the Boon Trove bulb, tuck it in the bra on the non-nursing side, and release to catch letdown.'],
      ['Unlatch correctly','Never pull baby off. Slide a clean pinky into the corner of baby’s mouth to break suction first.'],
      ['Nipple care after','A pea-sized dab of Earth Mama Nipple Butter on each nipple. For severe cracking, a thin layer of Lansinoh lanolin warmed between fingertips.']
    ]},
    {kind:'steps', title:'Pumping routine: Spectra S1 Plus', sub:'Starting 1 month postpartum.', steps:[
      ['Clean hands and lubricate flanges','Wash hands. A pea-sized dab of Earth Mama butter inside each flange tunnel to prevent friction.'],
      ['Warmth (optional)','Warm hot packs for 3–5 minutes if breasts are tender or slow to let down.'],
      ['Center flanges','Nipples centered in each flange before suction, moving freely without scraping the sides.'],
      ['Stimulation (massage mode)','Massage mode, cycle 70, vacuum 2–3, for 1.5–2 minutes until milk flows.'],
      ['Expression','Press massage again for expression mode: cycle 54, vacuum 4–5, up to your max comfortable level (it should never hurt). When flow slows around minute 8–10, massage mode for 1–2 minutes for a second letdown, then expression at cycle 46–50.'],
      ['Total time','15–20 minutes, or 2 minutes after the last drops.'],
      ['After','Turn off, break suction with a finger under the flange edge, and store the milk. If nipples are swollen or warm, cold packs for 10 minutes, then Earth Mama butter.']
    ]},
    {kind:'steps', title:'Pumping on the go: Eufy S1 wearables', sub:'Starting 1 month postpartum.', steps:[
      ['Set up','A trace of Earth Mama butter on the silicone inserts. A firm, supportive nursing bra that holds the pumps snug without over-compressing.']
    ]},
    {kind:'note', tone:'info', title:'Pumping comfort rule', text:'Always lubricate the flanges (Spectra and Eufy) with a thin layer of Earth Mama butter before suction, and keep vacuum in a comfortable range. Pumping should never pinch or hurt.'}
  ]
}
];
