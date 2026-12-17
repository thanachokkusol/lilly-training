type AnatomyGuide = {
  file: string;
  description: string;
  caption?: string;
  label?: string;
};

export const weightedTubePressGuide: AnatomyGuide = {
  file: "luna-weighted-tube-overhead-press.jpg",
  description: "ดันท่อน้ำหนักจากหน้าไหล่ขึ้นเหนือศีรษะ · Overhead Press",
};

export const bosuBurpeeGuide: AnatomyGuide = {
  file: "luna-bosu-burpee-overhead.jpg",
  description: "ค้ำมือบนแผ่นแบนของ BOSU แล้วลุกขึ้นยกเหนือศีรษะ · BOSU Burpee",
};

export const bosuClimberGuide: AnatomyGuide = {
  file: "luna-bosu-mountain-climber.jpg",
  description: "ค้ำมือบนแผ่นแบนของ BOSU แล้วดึงเข่าสลับข้าง · Mountain Climber",
};

export const benchClimberGuide: AnatomyGuide = {
  file: "luna-bench-elbow-plank-mountain-climber.jpg",
  description: "วางศอกบนม้านั่งแล้วดึงเข่าเข้าหาลำตัวสลับข้าง · Elbow Plank Mountain Climber",
};

export const medicineBallCrunchGuide: AnatomyGuide = {
  file: "medicine-ball-crunch.jpg",
  description: "ครันช์หยิบลูกบอล โดยให้ขาลอยประคองบอล เน้นกล้ามหน้าท้อง",
};

export const tricepsVBarGuide: AnatomyGuide = {
  file: "triceps-pushdown-v-bar.jpg",
  description: "กดเคเบิลด้ามตัววีแบบแข็งจากงอศอกจนเหยียดแขน เน้นกล้ามหลังแขน",
};

export const kettlebellRdlGuide: AnatomyGuide = {
  file: "kettlebell-romanian-deadlift.jpg",
  description: "พับสะโพกถือเคตเทิลเบลสองมือชิดขา เน้นต้นขาด้านหลังและก้น · Kettlebell Romanian Deadlift",
};

export const anatomyGuides: Readonly<Partial<Record<string, AnatomyGuide>>> = {
  "9264ADA1": { file: "luna-9264ada1.jpg", description: "กางแขนไหล่หลัง ทีละแขน (เคเบิล) · Reverse Fly Single Arm (Cable)" },
  "7D1BD41D": { file: "luna-7d1bd41d.jpg", description: "สาวเชือกลากเลื่อน · Sled Pull" },
  "2FA77B28": { file: "luna-2fa77b28.jpg", description: "นอนเตะขาสลับ · Flutter Kicks" },
  "023943F1": { file: "luna-023943f1.jpg", description: "โหนดึงตัว หงายมือ (ถ่วงน้ำหนัก) · Chin Up (Weighted)" },
  "07EBC4DC": { file: "luna-07ebc4dc.jpg", description: "กระโดดข้างขึ้นกล่อง · Lateral Box Jump" },
  "19A38071": { file: "luna-19a38071.jpg", description: "ยักไหล่ (เครื่อง) · Shrug (Machine)" },
  "C7AE420A": { file: "luna-c7ae420a.jpg", description: "โหนดึงสะบัก · Scapular Pull Ups" },
  "D6A73CF2": { file: "luna-d6a73cf2.jpg", description: "นอนคว่ำเงยคอ (ถ่วงน้ำหนัก) · Lying Neck Extension (Weighted)" },
  "31B8DA0F": { file: "luna-31b8da0f.jpg", description: "นอนหงายงอคอ (ถ่วงน้ำหนัก) · Lying Neck Curls (Weighted)" },
  "0B841777": { file: "luna-0b841777.jpg", description: "ยักไหล่ (บาร์เบล) · Shrug (Barbell)" },
  "95F2E076": { file: "luna-95f2e076.jpg", description: "นั่งงอข้อมือ (บาร์เบล) · Seated Wrist Curl (Barbell)" },
  "FE389074": { file: "luna-fe389074.jpg", description: "ยกบาร์จากแร็ก · Rack Pull" },
  "84A77566": { file: "luna-84a77566.jpg", description: "มุดใต้บาร์ดันลงสควอท · Press Under" },
  "E22F9358": { file: "luna-e22f9358.jpg", description: "ยกบาร์พุ่งเหนือหัว รับสูง · Power Snatch" },
  "018ADC12": { file: "luna-018adc12.jpg", description: "ก้มตัวดึงบาร์จากพื้น (บาร์เบล) · Pendlay Row (Barbell)" },
  "FBEE8279": { file: "luna-fbee8279.jpg", description: "ดันสะโพกครึ่งช่วง (บาร์เบล) · Partial Glute Bridge (Barbell)" },
  "D950429E": { file: "luna-d950429e.jpg", description: "งอแขนหน้า ลากบาร์ชิดตัว · Drag Curl" },
  "E644F828": { file: "luna-e644f828.jpg", description: "นอนดันอก จับกว้าง (บาร์เบล) · Bench Press - Wide Grip (Barbell)" },
  "55E6546F": { file: "luna-55e6546f.jpg", description: "ก้มตัวดึงหลัง (บาร์เบล) · Bent Over Row (Barbell)" },
  "C9CCB878": { file: "luna-c9ccb878.jpg", description: "กระโดดสลับเข่าสูง · High Knee Skips" },
  "150E076B": { file: "luna-150e076b.jpg", description: "วิ่งยกเข่าสูงอยู่กับที่ · High Knees" },
  "F5DEF1EB": { file: "luna-f5def1eb.jpg", description: "ซิสซี่สควอท เอนหลังย่อเข่า (ถ่วงน้ำหนัก) · Sissy Squat (Weighted)" },
  "EC2510CD": { file: "luna-ec2510cd.jpg", description: "ภาพปกหมวด · พิลาทิส · Pilates", label: "ภาพปกหมวด", caption: "ภาพประกอบหมวดการฝึก" },
  "527DA061": { file: "luna-527da061.jpg", description: "ภาพปกหมวด · ยืดเหยียด · Stretching", label: "ภาพปกหมวด", caption: "ภาพประกอบหมวดการฝึก" },
  "79EF4E4F": { file: "luna-79ef4e4f.jpg", description: "ภาพปกหมวด · วอร์มอัพ · Warm Up", label: "ภาพปกหมวด", caption: "ภาพประกอบหมวดการฝึก" },
  "8C9D2928": { file: "luna-8c9d2928.jpg", description: "ภาพปกหมวด · โยคะ · Yoga", label: "ภาพปกหมวด", caption: "ภาพประกอบหมวดการฝึก" },
  "47B9DF13": { file: "luna-47b9df13.jpg", description: "ถีบปลายเท้า บริหารน่อง (เครื่อง) · Calf Extension (Machine)" },
  "DE68C825": { file: "luna-de68c825.jpg", description: "กางแขนออกข้าง ทีละแขน (เคเบิล) · Single Arm Lateral Raise (Cable)" },
  "EC3B69A3": { file: "luna-ec3b69a3.jpg", description: "ก้มเหยียดหลังแขนไปหลัง (เคเบิล) · Triceps Kickback (Cable)" },
  "FFABC123": { file: "luna-ffabc123.jpg", description: "ยักไหล่ (เคเบิล) · Shrug (Cable)" },
  "30E293E3": { file: "luna-30e293e3.jpg", description: "สควอทเครื่องเพนดูลัม (เครื่อง) · Pendulum Squat (Machine)" },
  "742E5BD5": { file: "luna-742e5bd5.jpg", description: "ยักไหล่ (เครื่องสมิธ) · Shrug (Smith Machine)" },
  "652FEA39": { file: "luna-652fea39.jpg", description: "ดึงบาร์แรงระเบิด · Clean Pull" },
  "21310F5F": { file: "luna-21310f5f.jpg", description: "เหยียดหลังแขน (เคเบิล) · Triceps Extension (Cable)" },
  "DF3BDB9C": { file: "luna-df3bdb9c.jpg", description: "นอนคว่ำดึงหลัง (บาร์เบล) · Seal Row (Barbell)" },
  "1FF4097B": { file: "luna-1ff4097b.jpg", description: "นั่งงอแขน ศอกยันขา หมุนมือเข้าใน · Reverse Grip Concentration Curl" },
  "A41C7261": { file: "luna-a41c7261.jpg", description: "ครันช์ปั่นจักรยาน · Bicycle Crunch" },
  "970ADF87": { file: "luna-970adf87.jpg", description: "นอนเกร็งท้องโยกตัว · Hollow Rock" },
  "C10A5AC9": { file: "luna-c10a5ac9.jpg", description: "แพลงก์ดึงเข่าหาศอก · Spiderman" },
  "68CE0B9B": { file: "luna-68ce0b9b.jpg", description: "พิงม้านั่งดันสะโพก (เครื่อง) · Hip Thrust (Machine)" },
  "91FAFBA3": { file: "luna-91fafba3.jpg", description: "ดึงหลังจากที่ต่ำ แยกแขน (เครื่อง) · Iso-Lateral Low Row" },
  "A91838C0": { file: "luna-a91838c0.jpg", description: "โหนดึงตัวแบบเหวี่ยง · Kipping Pull Up" },
  "D5D0354D": { file: "luna-d5d0354d.jpg", description: "กางแขนออกข้าง (เครื่อง) · Lateral Raise (Machine)" },
  "B33B526E": { file: "luna-b33b526e.jpg", description: "งอแขนหน้าทีละแขน (เคเบิล) · Single Arm Curl (Cable)" },
  "6B4C797E": { file: "luna-6b4c797e.jpg", description: "นั่งหุบอก (เคเบิล) · Seated Chest Flys (Cable)" },
  "B09A1304": { file: "luna-b09a1304.jpg", description: "ดันไหล่เหนือหัว (เครื่องสมิธ) · Overhead Press (Smith Machine)" },
  "552AB030": { file: "luna-552ab030.jpg", description: "กดสายหลังแขน ทีละแขน (เคเบิล) · Single Arm Triceps Pushdown (Cable)" },
  "3BC06AD3": { file: "luna-3bc06ad3.jpg", description: "งอแขนหน้า 21 ครั้ง (บาร์เบล) · 21s Bicep Curl" },
  "D3095577": { file: "luna-d3095577.jpg", description: "ยกบาร์ขึ้นบ่าแล้วดันเหนือหัว · Clean and Press" },
  "286C1D0B": { file: "luna-286c1d0b.jpg", description: "ดึงน้ำหนักขึ้นชิดตัว ศอกสูง (เคเบิล) · Upright Row (Cable)" },
  "28BB4A95": { file: "luna-28bb4a95.jpg", description: "ดิพเน้นหลังแขน · Triceps Dip" },
  "10347BAC": { file: "luna-10347bac.jpg", description: "ดิพเน้นหลังแขน (ถ่วงน้ำหนัก) · Triceps Dip (Weighted)" },
  "923874CA": { file: "luna-923874ca.jpg", description: "พาบาร์ซ้ายขวา 180 องศา (แลนด์ไมน์) · Landmine 180" },
  "0F24286A": { file: "luna-0f24286a.jpg", description: "สควอทขาเดียว พาดขาหลัง (บาร์เบล) · Bulgarian Split Squat (Barbell)" },
  "502FCE31": { file: "luna-502fce31.jpg", description: "แพลงก์แตะไหล่ · Shoulder Taps" },
  "32HKJ34K": { file: "luna-32hkj34k.jpg", description: "เดินก้าวย่อ · Walking Lunge" },
  "115CC72C": { file: "luna-115cc72c.jpg", description: "เบอร์พีกระโดดไกล · Burpee Broad Jumps" },
  "AFC29472": { file: "luna-afc29472.jpg", description: "ยกตัวตรงแบบดรากอนแฟลก · Dragon Flag" },
  "238BA231": { file: "luna-238ba231.jpg", description: "ยืนเขย่งน่อง ขาเดียว · Single Leg Standing Calf Raise" },
  "B05C2C29": { file: "luna-b05c2c29.jpg", description: "ยืนเขย่งน่อง ขาเดียว (เครื่อง) · Single Leg Standing Calf Raise (Machine)" },
  "ACB2751D": { file: "luna-acb2751d.jpg", description: "ยืนเตะขาไปหลัง (เคเบิล) · Standing Cable Glute Kickbacks" },
  "0E4523F4": { file: "luna-0e4523f4.jpg", description: "ม้วนข้อมือยกน้ำหนัก · Wrist Roller" },
  "629AE73D": { file: "luna-629ae73d.jpg", description: "นั่งเตะขาเหยียดเข่า ทีละขา · Single Leg Extensions" },
  "0482DA98": { file: "luna-0482da98.jpg", description: "พยุงราวคู่ยกขาตรง · Leg Raise Parallel Bars" },
  "059E835D": { file: "luna-059e835d.jpg", description: "นั่งดันไหล่ (เครื่องใส่แผ่น) · Shoulder Press (Machine Plates)" },
  "08A2974E": { file: "luna-08a2974e.jpg", description: "ก้มตัวดึงหลัง ทีบาร์ · T Bar Row" },
  "7C50F118": { file: "luna-7c50f118.jpg", description: "โหนดึงข้อ จับกว้าง · Wide Pull Up" },
  "1E9A6B8E": { file: "luna-1e9a6b8e.jpg", description: "งอแขนหน้าบนแท่นเอียง (เครื่อง) · Preacher Curl (Machine)" },
  "B123DD01": { file: "luna-b123dd01.jpg", description: "ดึงแขนข้ามหัว บริหารปีก (เครื่อง) · Pullover (Machine)" },
  "C315DC2A": { file: "luna-c315dc2a.jpg", description: "กางแขนไหล่หลัง (เคเบิล) · Rear Delt Reverse Fly (Cable)" },
  "1ADF8723": { file: "luna-1adf8723.jpg", description: "ถีบขาไปหลัง บริหารก้น (เครื่อง) · Rear Kick (Machine)" },
  "8B5BED30": { file: "luna-8b5bed30.jpg", description: "กดสายหลังแขน หงายมือ · Reverse Grip Triceps Pushdown" },
  "7C0028C3": { file: "luna-7c0028c3.jpg", description: "นอนคว่ำยกขาไปหลัง · Reverse Hyperextension" },
  "0B9B92BA": { file: "luna-0b9b92ba.jpg", description: "ก้มดึงน้ำหนัก เน้นหลังขา (เครื่องสมิธ) · Romanian Deadlift (Smith Machine)" },
  "234897AB": { file: "luna-234897ab.jpg", description: "งอแขนจับเชือก (เคเบิล) · Rope Cable Curl" },
  "5122E7D9": { file: "luna-5122e7d9.jpg", description: "นั่งกดลง บริหารหลังแขน (เครื่อง) · Seated Dip Machine" },
  "234BC743": { file: "luna-234bc743.jpg", description: "นั่งกดมือจับลง บริหารหลังแขน · Seated Triceps Press" },
  "729237D1": { file: "luna-729237d1.jpg", description: "โหนดึงข้อ คว่ำมือ (ถ่วงน้ำหนัก) · Pull Up (Weighted)" },
  "8372BBCC": { file: "luna-8372bbcc.jpg", description: "หุบอกทีละแขน (เคเบิล) · Single Arm Cable Crossover" },
  "3FD83744": { file: "luna-3fd83744.jpg", description: "ถีบขา ทีละขา (เครื่อง) · Single Leg Press (Machine)" },
  "CC35A01F": { file: "luna-cc35a01f.jpg", description: "สควอท (เครื่อง) · Squat (Machine)" },
  "DDCC3821": { file: "luna-ddcc3821.jpg", description: "สควอท (เครื่องสมิธ) · Squat (Smith Machine)" },
  "AA52E8D2": { file: "luna-aa52e8d2.jpg", description: "ยืนเขย่งน่อง (เครื่องสมิธ) · Standing Calf Raise (Smith)" },
  "6120CAAB": { file: "luna-6120caab.jpg", description: "ยืนงอเข่า บริหารหลังขา (เครื่อง) · Standing Leg Curls" },
  "ABB00838": { file: "luna-abb00838.jpg", description: "ยกบาร์ขึ้นบ่า · Clean" },
  "9E09CEC3": { file: "luna-9e09cec3.jpg", description: "ยกบาร์ขึ้นบ่าแล้วส่งเหนือหัว · Clean and Jerk" },
  "B923B230": { file: "luna-b923b230.jpg", description: "เดดลิฟต์ ยกน้ำหนักจากพื้น (บาร์หกเหลี่ยม) · Deadlift (Trap bar)" },
  "FA5D0DE1": { file: "luna-fa5d0de1.jpg", description: "เดดลิฟต์ดึงสูงถึงอก · Deadlift High Pull" },
  "9F9C164B": { file: "luna-9f9c164b.jpg", description: "โหนดึงพลิกตัวขึ้นเหนือบาร์ · Muscle Up" },
  "A8814C06": { file: "luna-a8814c06.jpg", description: "สควอทแล้วดึงหลัง (เคเบิล) · Squat Row" },
  "28927A36": { file: "luna-28927a36.jpg", description: "ยืนยกแขนรูปตัว Y (เคเบิล) · Standing Y Raise (Cable)" },
  "EE2938D1": { file: "luna-ee2938d1.jpg", description: "โหนดึงข้อ อกแตะบาร์ · Sternum Pull up (Gironda)" },
  "FBB62888": { file: "luna-fbb62888.jpg", description: "บิดลำตัว (เครื่อง) · Torso Rotation" },
  "72880C57": { file: "luna-72880c57.jpg", description: "นั่งดึงลงบริหารปีก (เครื่อง) · Vertical Traction (Machine)" },
  "3092FADD": { file: "luna-3092fadd.jpg", description: "เหยียดหลังแขน (เครื่อง) · Triceps Extension (Machine)" },
  "CDC472B1": { file: "luna-cdc472b1.jpg", description: "กดบาร์หลังแขน (เคเบิล) · Triceps Pressdown" },
  "7B8D84E8": { file: "luna-7b8d84e8.jpg", description: "ดันไหล่เหนือหัว (บาร์เบล) · Overhead Press (Barbell)" },
  "37F9EDA7": { file: "luna-37f9eda7.jpg", description: "เอนตัวข้าง · Side Bend" },
  "99B49684": { file: "luna-99b49684.jpg", description: "แพลงก์หงาย · Reverse Plank" },
  "6D54A050": { file: "luna-6d54a050.jpg", description: "พยุงตัวยกขาตรงค้าง · L-Sit Hold" },
  "0E608350": { file: "luna-0e608350.jpg", description: "โหนยกตัวขนานพื้น ค้าง · Front Lever Hold" },
  "BC10A922": { file: "luna-bc10a922.jpg", description: "ครันช์ หัวต่ำ · Decline Crunch" },
  "BE3615CF": { file: "luna-be3615cf.jpg", description: "ยืนมือค้าง · Handstand Hold" },
  "0910BD28": { file: "luna-0910bd28.jpg", description: "นอนคว่ำเงยคอ · Lying Neck Extension" },
  "A2D838BD": { file: "luna-a2d838bd.jpg", description: "บิดตัวดึงสาย บนลงล่าง · Cable Twist (Up to down)" },
  "091737FA": { file: "luna-091737fa.jpg", description: "ก้มเหยียดหลังบนเบาะ (ถ่วงน้ำหนัก) · Back Extension (Weighted Hyperextension)" },
  "0FBF7195": { file: "luna-0fbf7195.jpg", description: "นอนดันอก (เครื่องสมิธ) · Bench Press (Smith Machine)" },
  "B94E35E1": { file: "luna-b94e35e1.jpg", description: "โหนยกเท้าแตะบาร์ · Toes to Bar" },
  "EB813C91": { file: "luna-eb813c91.jpg", description: "ก้มตัวดึงหลัง (เครื่องสมิธ) · Bent Over Row (Smith Machine)" },
  "487B3755": { file: "luna-487b3755.jpg", description: "พิงม้านั่งดันสะโพก ขาเดียว · Single Leg Hip Thrust" },
  "4F5866F8": { file: "luna-4f5866f8.jpg", description: "ก้มเหยียดหลังบนเบาะ · Back Extension (Hyperextension)" },
  "3D1CDC75": { file: "luna-3d1cdc75.jpg", description: "สควอทคาดเข็มขัด (เครื่อง) · Belt Squat (Machine)" },
  "A05C064D": { file: "luna-a05c064d.jpg", description: "นั่งเหยียดหลัง (เครื่อง) · Back Extension (Machine)" },
  "78683336": { file: "luna-78683336.jpg", description: "หุบอก (เครื่อง) · Chest Fly (Machine)" },
  "20870ED5": { file: "luna-20870ed5.jpg", description: "เดดลิฟต์ ยกน้ำหนักจากพื้น (เครื่องสมิธ) · Deadlift (Smith Machine)" },
  "FAF31231": { file: "luna-faf31231.jpg", description: "นอนดันอก หัวต่ำ (เครื่อง) · Decline Bench Press (Machine)" },
  "DBB91A3C": { file: "luna-dbb91a3c.jpg", description: "ยกแขนไปข้างหน้า (เคเบิล) · Front Raise (Cable)" },
  "29472BE1": { file: "luna-29472be1.jpg", description: "ดิพเน้นอก (ถ่วงน้ำหนัก) · Chest Dip (Weighted)" },
  "91237BDD": { file: "luna-91237bdd.jpg", description: "ดันปลายเท้า บริหารน่อง (เครื่อง) · Calf Press (Machine)" },
  "CBA02382": { file: "luna-cba02382.jpg", description: "เตะขาไปหลัง บริหารก้น (เครื่อง) · Glute Kickback (Machine)" },
  "68B83EE0": { file: "luna-68b83ee0.jpg", description: "เหยียดงอหลังขาบนเครื่อง · Glute Ham Raise" },
  "FFC106CB": { file: "luna-ffc106cb.jpg", description: "นอนดันอก หัวต่ำ (เครื่องสมิธ) · Decline Bench Press (Smith Machine)" },
  "D23C609B": { file: "luna-d23c609b.jpg", description: "โหนดึงตัว หงายมือ (มีตัวช่วย) · Chin Up (Assisted)" },
  "C469EA70": { file: "luna-c469ea70.jpg", description: "กางขา บริหารก้นข้าง (เคเบิล) · Hip Abduction (Cable)" },
  "1E42FD5F": { file: "luna-1e42fd5f.jpg", description: "แฮ็กสควอท (เครื่อง) · Hack Squat (Machine)" },
  "22578A94": { file: "luna-22578a94.jpg", description: "หุบขา บริหารขาหนีบ (เคเบิล) · Hip Adduction (Cable)" },
  "24706DCD": { file: "luna-24706dcd.jpg", description: "ดันอกแยกแขน (เครื่อง) · Iso-Lateral Chest Press (Machine)" },
  "3A6FA3D1": { file: "luna-3a6fa3d1.jpg", description: "นอนดันอก เบาะเอียงขึ้น (เครื่องสมิธ) · Incline Bench Press (Smith Machine)" },
  "291ABA92": { file: "luna-291aba92.jpg", description: "พิงม้านั่งดันสะโพก (เครื่องสมิธ) · Hip Thrust (Smith Machine)" },
  "98237BA2": { file: "luna-98237ba2.jpg", description: "พยุงราวคู่ยกเข่า · Knee Raise Parallel Bars" },
  "AA1EB7D8": { file: "luna-aa1eb7d8.jpg", description: "นั่งดึงหลังแยกแขน (เครื่อง) · Iso-Lateral Row (Machine)" },
  "3F5F8D40": { file: "luna-3f5f8d40.jpg", description: "สควอทขากว้าง ซูโม่ · Sumo Squat" },
  "06745E58": { file: "luna-06745e58.jpg", description: "ยืนเขย่งน่อง · Standing Calf Raise" },
  "9694DA61": { file: "luna-9694da61.jpg", description: "สควอท (ตัวเปล่า) · Squat (Bodyweight)" },
  "218DA87C": { file: "luna-218da87c.jpg", description: "นอนคว่ำยกแขนขา · Superman" },
  "75BAC5C3": { file: "luna-75bac5c3.jpg", description: "นอนยกตัวแตะปลายเท้า · Toe Touch" },
  "6BE68B62": { file: "luna-6be68b62.jpg", description: "พับตัวรูปตัว V · V Up" },
  "7E93E23F": { file: "luna-7e93e23f.jpg", description: "นอนคว่ำดึงหลัง (ดัมเบล) · Seal Row (Dumbbell)" },
  "1006DF48": { file: "luna-1006df48.jpg", description: "นั่งงอข้อมือ หงายมือ · Seated Palms Up Wrist Curl" },
  "2A48E443": { file: "luna-2a48e443.jpg", description: "เดดลิฟต์ขาเกือบตรง · Straight Leg Deadlift" },
  "E53CCBE5": { file: "luna-e53ccbe5.jpg", description: "ยืนเขย่งน่อง (บาร์เบล) · Standing Calf Raise (Barbell)" },
  "FB09C938": { file: "luna-fb09c938.jpg", description: "ยกบาร์พุ่งเหนือหัว · Snatch" },
  "E51CCBE5": { file: "luna-e51ccbe5.jpg", description: "ยืนเขย่งน่อง ขาเดียว (บาร์เบล) · Single Leg Standing Calf Raise (Barbell)" },
  "9202CC23": { file: "luna-9202cc23.jpg", description: "นั่งยกหลังมือ (บาร์เบล) · Seated Wrist Extension (Barbell)" },
  "CE1054CE": { file: "luna-ce1054ce.jpg", description: "สควอทค้างล่าง (บาร์เบล) · Pause Squat (Barbell)" },
  "BA3DE542": { file: "luna-ba3de542.jpg", description: "กระโดดยักไหล่ถือบาร์ · Jump Shrug" },
  "74103F24": { file: "luna-74103f24.jpg", description: "นอนดันหลังแขน ลดบาร์ใกล้คาง (บาร์เบล) · JM Press (Barbell)" },
  "49C922A1": { file: "luna-49c922a1.jpg", description: "นอนยกสะโพก (บาร์เบล) · Glute Bridge (Barbell)" },
  "38FC1AB9": { file: "luna-38fc1ab9.jpg", description: "สควอทแตะกล่อง (บาร์เบล) · Box Squat (Barbell)" },
  "796E8E2C": { file: "luna-796e8e2c.jpg", description: "ยกแขนไปข้างหน้า (สายแขวน) · Front Raise (Suspension)" },
  "982734D4": { file: "luna-982734d4.jpg", description: "ยืนดันแผ่นไปข้างหน้า · Plate Press" },
  "54E60954": { file: "luna-54e60954.jpg", description: "กางแขนยกแผ่นเหนือหัว · Overhead Plate Raise" },
  "D2FE7B2E": { file: "luna-d2fe7b2e.jpg", description: "ดึงบาร์ลงบริหารปีก (ยางยืด) · Lat Pulldown (Band)" },
  "99507114": { file: "luna-99507114.jpg", description: "เดดลิฟต์ ยกน้ำหนักจากพื้น (ยางยืด) · Deadlift (Band)" },
  "40C6A9FC": { file: "luna-40c6a9fc.jpg", description: "สควอทอุ้มบาร์ในข้อพับศอก · Zercher Squat" },
  "90E506D5": { file: "luna-90e506d5.jpg", description: "สควอทแล้วดันเหนือหัว (บาร์เบล) · Thruster (Barbell)" },
  "6622E5A0": { file: "luna-6622e5a0.jpg", description: "สควอทขากว้าง ซูโม่ (บาร์เบล) · Sumo Squat (Barbell)" },
  "E764B907": { file: "luna-e764b907.jpg", description: "ส่งบาร์เหนือหัว แยกขา · Split Jerk" },
  "93472AC1": { file: "luna-93472ac1.jpg", description: "ก้มดึงน้ำหนัก ยืนขาเดียว (บาร์เบล) · Single Leg Romanian Deadlift (Barbell)" },
  "112FC6B7": { file: "luna-112fc6b7.jpg", description: "งอแขน คว่ำมือ (บาร์เบล) · Reverse Curl (Barbell)" },
  "542F3CD5": { file: "luna-542f3cd5.jpg", description: "ดันไหล่ใช้แรงขาส่ง · Push Press" },
  "C628D768": { file: "luna-c628d768.jpg", description: "ยกบาร์ขึ้นบ่า รับสูง · Power Clean" },
  "2CFED196": { file: "luna-2cfed196.jpg", description: "สควอทชูบาร์เหนือหัว · Overhead Squat" },
  "C732C341": { file: "luna-c732c341.jpg", description: "ดึงหลังแขนเดียว ยืนข้างแลนด์ไมน์ (บาร์เบล) · Meadows Rows (Barbell)" },
  "F4E77594": { file: "luna-f4e77594.jpg", description: "ยกบาร์จากต้นขาพุ่งเหนือหัว · Hang Snatch" },
  "BD4E7E53": { file: "luna-bd4e7e53.jpg", description: "ยกบาร์จากต้นขาขึ้นบ่า · Hang Clean" },
  "AC5A4C58": { file: "luna-ac5a4c58.jpg", description: "แฮ็กสควอท บาร์อยู่หลังขา · Hack Squat" },
  "4180C405": { file: "luna-4180c405.jpg", description: "ก้มตัวหลังตรง แบกบาร์ (บาร์เบล) · Good Morning (Barbell)" },
  "867AC3B6": { file: "luna-867ac3b6.jpg", description: "นอนดันอก ยกเท้า (บาร์เบล) · Feet Up Bench Press (Barbell)" },
  "DDB29047": { file: "luna-ddb29047.jpg", description: "งอข้อมือ บาร์อยู่หลังตัว (บาร์เบล) · Behind the Back Wrist Curl (Barbell)" },
  "F1258206": { file: "luna-f1258206.jpg", description: "สควอท (ยางยืด) · Squat (Band)" },
  "56808FD2": { file: "luna-56808fd2.jpg", description: "โหนดึงข้อ คว่ำมือ (ยางยืด) · Pull Up (Band)" },
  "DF200976": { file: "luna-df200976.jpg", description: "กางแขนออกข้าง (ยางยืด) · Lateral Raise (Band)" },
  "EC02979E": { file: "luna-ec02979e.jpg", description: "เดินข้างคล้องยาง · Lateral Band Walks" },
  "1D4B3D6B": { file: "luna-1d4b3d6b.jpg", description: "งอแขนแบบค้อน (ยางยืด) · Hammer Curl (Band)" },
  "47B036EF": { file: "luna-47b036ef.jpg", description: "ยกแขนไปข้างหน้า (ยางยืด) · Front Raise (Band)" },
  "EAC7D9C5": { file: "luna-eac7d9c5.jpg", description: "ดันอก (ยางยืด) · Chest Press (Band)" },
  "DDB7C19F": { file: "luna-ddb7c19f.jpg", description: "หุบอก (ยางยืด) · Chest Fly (Band)" },
  "EA820646": { file: "luna-ea820646.jpg", description: "ก้มตัวดึงหลัง (ยางยืด) · Bent Over Row (Band)" },
  "E8D86EE8": { file: "luna-e8d86ee8.jpg", description: "ดึงยางแยกหน้าอก · Band Pullaparts" },
  "7AB9A362": { file: "luna-7ab9a362.jpg", description: "ดึงน้ำหนักขึ้นชิดตัว ศอกสูง (บาร์เบล) · Upright Row (Barbell)" },
  "2F8D3067": { file: "luna-2f8d3067.jpg", description: "เหยียดหลังแขน (บาร์เบล) · Triceps Extension (Barbell)" },
  "073032BB": { file: "luna-073032bb.jpg", description: "ยืนดันไหล่ (บาร์เบล) · Standing Military Press (Barbell)" },
  "2348AB72": { file: "luna-2348ab72.jpg", description: "นอนคว่ำเบาะเอียงงอแขนหน้า (บาร์เบล) · Spider Curl (Barbell)" },
  "875F585F": { file: "luna-875f585f.jpg", description: "นอนเหยียดหลังแขน (บาร์เบล) · Skullcrusher (Barbell)" },
  "1837BA23": { file: "luna-1837ba23.jpg", description: "ดันไหล่ทีละแขน (แลนด์ไมน์, บาร์เบล) · Single Arm Landmine Press (Barbell)" },
  "91AF29E0": { file: "luna-91af29e0.jpg", description: "นั่งดันไหล่เหนือหัว (บาร์เบล) · Seated Overhead Press (Barbell)" },
  "2B4B7310": { file: "luna-2b4b7310.jpg", description: "ก้มดึงน้ำหนัก เน้นหลังขา (บาร์เบล) · Romanian Deadlift (Barbell)" },
  "4F942934": { file: "luna-4f942934.jpg", description: "งอแขนหน้าบนแท่นเอียง (บาร์เบล) · Preacher Curl (Barbell)" },
  "6E6EE645": { file: "luna-6e6ee645.jpg", description: "ก้าวย่อลันจ์ (บาร์เบล) · Lunge (Barbell)" },
  "983274DD": { file: "luna-983274dd.jpg", description: "สควอทแล้วดันขึ้น (แลนด์ไมน์) · Landmine Squat and Press" },
  "D7D7FCCE": { file: "luna-d7d7fcce.jpg", description: "ก้มตัวดึงหลัง (แลนด์ไมน์) · Landmine Row" },
  "1283BBA6": { file: "luna-1283bba6.jpg", description: "สควอทลึกสุด · Full Squat" },
  "BD86EFD5": { file: "luna-bd86efd5.jpg", description: "ยกแขนไปข้างหน้า (บาร์เบล) · Front Raise (Barbell)" },
  "D53F2886": { file: "luna-d53f2886.jpg", description: "นอนพื้นดันอก (บาร์เบล) · Floor Press (Barbell)" },
  "01A35BF9": { file: "luna-01a35bf9.jpg", description: "งอแขนหน้า (บาร์หยัก EZ) · EZ Bar Biceps Curl" },
  "DA0F0470": { file: "luna-da0f0470.jpg", description: "นอนดันอก หัวต่ำ (บาร์เบล) · Decline Bench Press (Barbell)" },
  "5F09F0FC": { file: "luna-5f09f0fc.jpg", description: "โหนดึงข้อบนห่วง · Ring Pull Up" },
  "8A2E6481": { file: "luna-8a2e6481.jpg", description: "เอนตัวดึงหลัง (สายแขวน) · Low Row (Suspension)" },
  "D410F649": { file: "luna-d410f649.jpg", description: "แพลงก์ดึงเข่าเข้าอก (สายแขวน) · Jack Knife (Suspension)" },
  "720B0D70": { file: "luna-720b0d70.jpg", description: "หุบอก (สายแขวน) · Chest Fly (Suspension)" },
  "0B4C1902": { file: "luna-0b4c1902.jpg", description: "งอแขนหน้า (สายแขวน) · Bicep Curl (Suspension)" },
  "2982AA23": { file: "luna-2982aa23.jpg", description: "นั่งบิดตัวซ้ายขวา (ถ่วงน้ำหนัก) · Russian Twist (Weighted)" },
  "9373FSD1": { file: "luna-9373fsd1.jpg", description: "บีบแผ่นดันไปข้างหน้า · Plate Squeeze (Svend Press)" },
  "DBF9273A": { file: "luna-dbf9273a.jpg", description: "ยกแผ่นไปข้างหน้า · Plate Front Raise" },
  "9283ABD5": { file: "luna-9283abd5.jpg", description: "งอแขนหน้า (แผ่นน้ำหนัก) · Plate Curl" },
  "A1F47ACC": {
    file: "luna-a1f47acc.jpg",
    description: "สควอทโยนบอลใส่ผนัง · Wall Ball",
  },
  "F30A4F01": {
    file: "luna-f30a4f01.jpg",
    description: "เดินก้าวย่อ (ถุงทราย) · Walking Lunge (Sandbag)",
  },
  "AC0A1BF3": {
    file: "luna-ac0a1bf3.jpg",
    description: "ดันเลื่อน · Sled Push",
  },
  "AEA56BDC": {
    file: "luna-aea56bdc.jpg",
    description: "วิดพื้นบนห่วง · Ring Push Up",
  },
  "C43825EA": {
    file: "luna-c43825ea.jpg",
    description: "วิดพื้น เท้าสูง · Decline Push Up",
  },
  "56092DD1": {
    file: "luna-56092dd1.jpg",
    description: "กระโดดขึ้นกล่อง · Box Jump",
  },
  "CD6DC8E5": {
    file: "luna-cd6dc8e5.jpg",
    description: "ดันหลังแขนกับม้านั่ง · Bench Dip",
  },
  "99D5F10E": {
    file: "luna-99d5f10e.jpg",
    description: "ลูกกลิ้งหน้าท้อง · Ab Wheel",
  },
  "6182EE83": {
    file: "luna-6182ee83.jpg",
    description: "เหยียดหลังแขน (สายแขวน) · Triceps Extension (Suspension)",
  },
  "B82D6418": {
    file: "luna-b82d6418.jpg",
    description: "สควอท (สายแขวน) · Squat (Suspension)",
  },
  "8C331CD8": {
    file: "cable-pull-through.jpg",
    description: "หันหลังให้รอกต่ำ จับเชือกลอดระหว่างขา พับสะโพกแล้วดันกลับยืน",
  },
  "2DBCA395": {
    file: "behind-the-back-cable-curl.jpg",
    description: "ยืนเหลื่อมเท้าหน้ารอกสองข้าง ให้ศอกอยู่หลังลำตัวแล้วงอศอกยกมือจับขึ้น",
  },
  "BE289E45": {
    file: "cable-lateral-raise.jpg",
    description: "จับรอกล่างด้วยมือฝั่งไกล ยกแขนออกด้านข้างจนถึงระดับไหล่",
  },
  "92D858EA": {
    file: "cable-low-to-high-twist.jpg",
    description: "จับสายรอกต่ำสองมือ แล้วหมุนอกดึงจากข้างเข่าขึ้นเหนือไหล่ฝั่งตรงข้าม",
  },
  "582ADA23": {
    file: "overhead-cable-curl.jpg",
    description: "ยืนกลางรอกสูงสองข้าง กางต้นแขนคงไว้ แล้วงอศอกดึงมือเข้าหาศีรษะ",
  },
  "293483AD": {
    file: "low-cable-fly-crossovers.jpg",
    description: "จับมือจากรอกต่ำแล้วโอบขึ้นมาประกบกันที่อกบนโดยงอศอกเล็กน้อย",
  },
  "B5EFBF9C": {
    file: "overhead-cable-triceps-extension.jpg",
    description: "หันหลังให้รอก ถือปลายเชือกหลังศีรษะ แล้วเหยียดศอกไปด้านหน้าและขึ้น",
  },
  "9F48F858": {
    file: "cable-reverse-curl.jpg",
    description: "คว่ำมือจับบาร์สั้นจากรอกล่าง งอศอกดึงบาร์ขึ้นโดยไม่เหวี่ยงลำตัว",
  },
  "D731CCA8": {
    file: "bodyweight-lateral-squat.jpg",
    description: "คงเท้าทั้งสองกว้างไว้แล้วถ่ายน้ำหนักย่อไปข้างหนึ่ง โดยขาอีกข้างเหยียด",
  },
  "F2A37357": {
    file: "bodyweight-lateral-lunge.jpg",
    description: "เริ่มยืนเท้าใกล้กัน ก้าวออกด้านข้างแล้วพับสะโพกย่อลง",
  },
  "B74A95BB": {
    file: "kneeling-push-up.jpg",
    description: "ค้ำมือและเข่ากับพื้น คงแนวไหล่ถึงเข่า แล้วลดอกก่อนดันกลับ",
  },
  "BD5935CF": {
    file: "lying-knee-raise.jpg",
    description: "นอนหงาย ยกเท้าพ้นพื้น จากนั้นงอเข่าเข้าหาอกโดยคุมหลังล่าง",
  },
  "22FEDCA4": {
    file: "lying-neck-curl.jpg",
    description: "นอนหงายให้ศีรษะพ้นขอบม้า เก็บคางและงอคอเบา ๆ โดยไหล่ไม่ลอย",
  },
  "F60BDDF8": {
    file: "negative-pull-up.jpg",
    description: "เริ่มคางเหนือบาร์โดยใช้กล่องช่วย แล้วลดตัวลงช้า ๆ จนแขนเหยียด",
  },
  "108D7A14": {
    file: "nordic-hamstring-curl.jpg",
    description: "ตรึงข้อเท้า รักษาแนวสะโพกแล้วเอนทั้งลำตัวไปข้างหน้าช้า ๆ ใช้มือรับเมื่อจำเป็น",
  },
  "3FF6A22E": {
    file: "bodyweight-pistol-squat.jpg",
    description: "ย่อขาข้างเดียวโดยเหยียดขาอีกข้างไปหน้า ไม่ใช้มือค้ำ",
  },
  "DBE341AA": {
    file: "oblique-crunch.jpg",
    description: "วางเข่าชิดไปข้างหนึ่ง แล้วยกสะบักบีบหน้าท้องด้านข้าง",
  },
  "31436F5D": {
    file: "plank-up-down.jpg",
    description: "เปลี่ยนจากแพลงก์ท่อนแขนเป็นแพลงก์มือทีละข้างโดยคุมสะโพก",
  },
  "0EFE8162": {
    file: "pike-push-up.jpg",
    description: "ดันสะโพกสูงเป็นตัว V คว่ำ งอศอกลดศีรษะใกล้พื้นแล้วดันกลับ",
  },
  "CBC0D834": {
    file: "single-leg-glute-bridge.jpg",
    description: "นอนหงาย งอขาข้างหนึ่งลอยไว้ แล้วกดเท้าข้างที่วางพื้นยกสะโพก",
  },
  "19372ABC": {
    file: "weighted-push-up.jpg",
    description: "วิดพื้นโดยมีแผ่นน้ำหนักวางบนหลังส่วนบน คงแนวลำตัวตลอด",
  },
  "51A0EDAA": {
    file: "ring-dip.jpg",
    description: "ค้ำบนห่วงแขนเหยียด งอศอกลดตัวแล้วดันขึ้นโดยคุมห่วงทั้งสอง",
  },
  "90427D4A": {
    file: "dumbbell-spider-curl.jpg",
    description: "แนบอกกับม้าเอียง ปล่อยแขนห้อยแล้วงอศอกยกดัมเบลขึ้นโดยไม่ขยับต้นแขน",
  },
  "DCFF3E9F": {
    file: "dumbbell-squat.jpg",
    description: "ถือดัมเบลข้างตัว ย่อลงโดยให้เข่าชี้ตามปลายเท้าแล้วดันกลับ",
  },
  "A733CC5B": {
    file: "dumbbell-walking-lunge.jpg",
    description: "ถือดัมเบลสองข้าง ก้าวย่อขาหน้าแล้วลุกก้าวต่อไป",
  },
  "72297E8C": {
    file: "dumbbell-waiter-curl.jpg",
    description: "ประคองหัวดัมเบลแนวตั้งด้วยสองฝ่ามือ แล้วงอศอกยกขึ้นด้านหน้า",
  },
  "123EE239": {
    file: "dumbbell-zottman-curl.jpg",
    description: "งอศอกยกดัมเบลด้วยมือหงาย แล้วคว่ำฝ่ามือที่จุดบนก่อนลดลง",
  },
  "20C1A3CB": {
    file: "dumbbell-split-squat.jpg",
    description: "แยกเท้าหน้าหลังค้างไว้ ถือดัมเบลข้างตัวแล้วลดเข่าหลังลง",
  },
  "08590920": {
    file: "hanging-knee-raise.jpg",
    description: "โหนบาร์แขนตรง งอเข่ายกขึ้นพร้อมม้วนสะโพกเล็กน้อย",
  },
  "92B8C7E1": {
    file: "bodyweight-hip-thrust.jpg",
    description: "พาดหลังบนขอบม้านั่งแล้วกดเท้าดันสะโพกขึ้นโดยใช้น้ำหนักตัว",
  },
  "70D4EBBF": {
    file: "bodyweight-jump-squat.jpg",
    description: "ย่อสควอทแล้วดีดตัวกระโดดขึ้นพร้อมเหวี่ยงแขน ก่อนลงอย่างนุ่มนวล",
  },
  "32B0B590": {
    file: "jackknife-sit-up.jpg",
    description: "นอนหงาย ยกตัวพร้อมงอเข่าเข้าหาอกและเอื้อมแขนไปด้านหน้า",
  },
  "4288G454": {
    file: "kettlebell-halo.jpg",
    description: "ยืนตรง จับหูเคตเทิลเบลสองมือแล้วหมุนอ้อมศีรษะโดยลำตัวนิ่ง",
  },
  "55BA475A": {
    file: "kettlebell-around-the-world.jpg",
    description: "ยืนตรง ส่งเคตเทิลเบลสลับมือรอบสะโพกทั้งด้านหน้าและด้านหลัง",
  },
  "39C99849": {
    file: "incline-push-up.jpg",
    description: "ค้ำมือบนม้าที่มั่นคง ถือแนวลำตัวตรง แล้วลดอกเข้าหาม้าก่อนดันขึ้น",
  },
  "991833C2": {
    file: "jumping-jack.jpg",
    description: "เริ่มเท้าชิดแขนข้างตัว กระโดดแยกเท้าพร้อมยกแขนขึ้นแล้วกลับ",
  },
  "5CC07A1F": {
    file: "jumping-lunge.jpg",
    description: "ดีดตัวจากท่าลันจ์ สลับขากลางอากาศ และงอเข่ารับเมื่อลง",
  },
  "B31EB524": {
    file: "wide-elbow-dumbbell-triceps-press.jpg",
    description: "นอนราบ กางศอกขณะลดดัมเบลเข้ากลางอก แล้วเหยียดขึ้น",
  },
  "99C1F2AD": {
    file: "cable-bench-press.jpg",
    description: "นอนหงายระหว่างรอกต่ำ กดมือจับสองข้างจากข้างอกขึ้นเหนืออก",
  },
  "ADA8623C": {
    file: "cable-bicep-curl.jpg",
    description: "ยืนหงายมือจับบาร์สั้นจากรอกล่าง งอศอกดึงบาร์ขึ้นโดยศอกชิดตัว",
  },
  "651F844C": {
    file: "cable-fly-crossovers.jpg",
    description: "กางแขนจับรอกสองข้างที่สูงกว่าไหล่ แล้วโอบมือเข้าหากันหน้าท้องบน",
  },
  "36E8F14E": {
    file: "cable-hammer-curl.jpg",
    description: "จับปลายเชือกรอกล่างในแนวค้อน งอศอกดึงขึ้นโดยข้อมือตรง",
  },
  "90B04F96": {
    file: "wall-handstand-push-up.jpg",
    description: "ตั้งท่ากลับหัวให้ส้นพิงผนัง งอศอกลดศีรษะใกล้พื้นแล้วดันกลับ",
  },
  "F8356514": {
    file: "hanging-leg-raise.jpg",
    description: "โหนบาร์แขนตรง ยกขาเกือบตรงถึงระดับสะโพกโดยไม่เหวี่ยง",
  },
  "30F03BF0": {
    file: "front-lever-raise.jpg",
    description: "จากโหนแขนตรง ยกทั้งลำตัวและขาขึ้นจนเกือบขนานพื้นแล้วลดกลับ",
  },
  "878CD1D0": {
    file: "dumbbell-shoulder-press.jpg",
    description: "นั่งพิงพนัก ยกดัมเบลจากระดับไหล่ขึ้นตรงเหนือไหล่ทั้งสองข้าง",
  },
  "5DA40761": {
    file: "single-leg-dumbbell-calf-raise.jpg",
    description: "ยืนปลายเท้าข้างเดียวบนขอบแท่น ลดส้นแล้วเขย่งขึ้นโดยถือดัมเบลข้างตัว",
  },
  "937292AB": {
    file: "single-leg-dumbbell-romanian-deadlift.jpg",
    description: "ยืนลงน้ำหนักขาเดียว พับสะโพกพร้อมส่งขาอีกข้างไปด้านหลัง ให้ดัมเบลอยู่ใกล้ขา",
  },
  "8347DFD1": {
    file: "single-arm-dumbbell-tricep-extension.jpg",
    description: "นั่งถือดัมเบลมือเดียวเหนือศีรษะ งอศอกให้ดัมเบลลงไปด้านหลังแล้วเหยียดกลับ",
  },
  "7593855D": {
    file: "dumbbell-suitcase-carry.jpg",
    description: "เดินถือดัมเบลข้างเดียวโดยให้ลำตัวตั้งตรงและไม่เอียงตามน้ำหนัก",
  },
  "B4F2FF72": {
    file: "seated-ab-scissors.jpg",
    description: "นั่งเอนตัวค้ำมือ ยกขาตรงพ้นพื้นแล้วไขว้สลับข้าง",
  },
  "594450D2": {
    file: "bicycle-crunch-raised-legs.jpg",
    description: "ยกสะบักและขาทั้งสองค้างสูง แล้วหมุนศอกฝั่งตรงข้ามเข้าหาเข่าสลับข้าง",
  },
  "86B00DDE": {
    file: "burpee-over-the-bar.jpg",
    description: "ลดตัวในท่าวิดพื้นแล้วลุกกระโดดข้ามบาร์ด้วยสองเท้า",
  },
  "B2398CD1": {
    file: "weighted-decline-crunch.jpg",
    description: "เกี่ยวขากับม้าลาดลง ถือแผ่นน้ำหนักแนบอกแล้วม้วนสะบักขึ้น",
  },
  "B7192800": {
    file: "dragonfly.jpg",
    description: "นอนหงายจับขอบม้านั่งไว้เหนือศีรษะ ยกขาและสะโพกขึ้นพร้อมกัน",
  },
  "026FD047": {
    file: "dumbbell-side-bend.jpg",
    description: "ถือดัมเบลข้างเดียว เอนลำตัวด้านข้างช้า ๆ โดยไม่หมุนตัว",
  },
  "ABEC557F": {
    file: "dumbbell-shrug.jpg",
    description: "ยืนถือดัมเบลแขนตรง ยกไหล่ขึ้นแล้วลดลงโดยไม่หมุนไหล่",
  },
  "D1CD146F": {
    file: "single-leg-dumbbell-hip-thrust.jpg",
    description: "พาดหลังบนม้า ประคองดัมเบลที่สะโพก ดันสะโพกด้วยเท้าข้างเดียว",
  },
  "D4A2FE7E": {
    file: "dumbbell-around-the-world.jpg",
    description: "นอนหงายบนม้า กวาดดัมเบลสองลูกจากหน้าต้นขาออกเป็นวงกว้างไปเหนือศีรษะ",
  },
  "BE89C631": {
    file: "dumbbell-hex-press.jpg",
    description: "บีบหน้าด้านแบนของดัมเบลหัวหกเหลี่ยมเข้าหากัน แล้วดันขึ้นจากอก",
  },
  "1B89CA1B": {
    file: "dumbbell-renegade-row.jpg",
    description: "ตั้งแพลงก์บนดัมเบลสองลูก ดึงข้างหนึ่งเข้าลำตัวโดยยังค้ำอีกข้าง",
  },
  "F3717B0E": {
    file: "dumbbell-snatch.jpg",
    description: "พับสะโพกจับดัมเบลมือเดียว แล้วใช้แรงจากขาดันให้ดัมเบลขึ้นไปจบเหนือไหล่",
  },
  "D8460FA6": {
    file: "dumbbell-reverse-wrist-curl.jpg",
    description: "วางปลายแขนบนต้นขา คว่ำมือ แล้วกระดกหลังมือขึ้นโดยปลายแขนยังแนบ",
  },
  "C01F58D1": {
    file: "seated-incline-dumbbell-hammer-curl.jpg",
    description: "นั่งพิงม้าเอียง งอศอกยกดัมเบลโดยให้ฝ่ามือหันเข้าหากันตลอด",
  },
  "942BAD12": {
    file: "dumbbell-pinwheel-curl.jpg",
    description: "เริ่มถือดัมเบลหน้าต้นขา แล้วยกมือแนวค้อนเฉียงเข้ากลางอกทีละข้าง",
  },
  "8BAB2735": {
    file: "seated-incline-dumbbell-curl.jpg",
    description: "นั่งพิงม้าเอียง งอศอกยกดัมเบลพร้อมหมุนฝ่ามือขึ้น",
  },
  "E5988A0A": {
    file: "dumbbell-rear-delt-reverse-fly.jpg",
    description: "พับสะโพกและกางดัมเบลออกด้านข้าง โดยคงศอกงอเล็กน้อย เน้นไหล่หลัง",
  },
  "6433CD93": {
    file: "kettlebell-shoulder-press.jpg",
    description: "ยืนถือเคตเทิลเบลหน้าไหล่ข้างเดียว ดันขึ้นเหนือไหล่โดยไม่แอ่นหลัง",
  },
  "10313AFD": {
    file: "kettlebell-thruster.jpg",
    description: "ย่อสควอทให้เคตเทิลเบลอยู่หน้าไหล่ แล้วใช้แรงส่งจากการยืนดันลูกขึ้นเหนือศีรษะ",
  },
  "8293E554": {
    file: "dumbbell-front-raise.jpg",
    description: "ยืนถือดัมเบลหน้าต้นขา ยกแขนไปด้านหน้าถึงระดับไหล่โดยไม่เหวี่ยง",
  },
  "DA5430FC": {
    file: "dumbbell-hip-thrust.jpg",
    description: "พาดหลังส่วนบนที่ขอบม้า ประคองดัมเบลบนสะโพกแล้วดันสะโพกขึ้น",
  },
  "A351AED7": {
    file: "dumbbell-decline-chest-fly.jpg",
    description: "เกี่ยวเท้ากับลูกกลิ้งของม้าลาดลง กางแขนออกทั้งสองข้างโดยคงศอกงอเล็กน้อย",
  },
  "4C6721B9": {
    file: "overhead-dumbbell-lunge.jpg",
    description: "ค้างดัมเบลเหนือไหล่ทั้งสองข้าง ก้าวขาหน้าแล้วลดเข่าหลังลง",
  },
  "3D0C7C75": {
    file: "dumbbell-goblet-squat.jpg",
    description: "ถือดัมเบลแนวตั้งชิดอก ย่อตัวโดยให้เข่าและปลายเท้าชี้ทางเดียวกัน",
  },
  "9930DF71": {
    file: "seated-overhead-dumbbell-press.jpg",
    description: "นั่งพิงเบาะ ดันดัมเบลสองข้างจากระดับไหล่ขึ้นเหนือศีรษะ",
  },
  "9372FFAA": {
    file: "seated-dumbbell-lateral-raise.jpg",
    description: "นั่งบนม้า ยกดัมเบลออกด้านข้างถึงระดับไหล่โดยงอศอกเล็กน้อย",
  },
  "89304423": {
    file: "kettlebell-snatch.jpg",
    description: "จากท่าพับสะโพก ดึงเคตเทิลเบลมือเดียวขึ้นชิดตัวและรับเหนือไหล่ด้วยแขนเหยียด",
  },
  "5F8903BF": {
    file: "kettlebell-turkish-get-up.jpg",
    description: "คงเคตเทิลเบลเหนือไหล่ข้างเดิมจากนอนหงาย ยันศอก ตั้งเข่าข้างหนึ่ง และยืน",
  },
  "05487216": {
    file: "kettlebell-gorilla-row.jpg",
    description: "กางเท้าคร่อมเคตเทิลเบลสองลูก ค้ำลูกหนึ่งกับพื้น แล้วดึงอีกลูกขึ้นด้วยศอก",
  },
  "F99C211D": {
    file: "kettlebell-clean.jpg",
    description: "เหวี่ยงเคตเทิลเบลมือเดียวจากล่างแล้วรับที่หน้าไหล่ โดยแนบศอกข้างลำตัว",
  },
  "4E239ED8": {
    file: "kettlebell-curl.jpg",
    description: "ยืนถือเคตเทิลเบลข้างละลูก งอศอกยกขึ้นโดยไม่เหวี่ยงลำตัว",
  },
  "5E10D0E6": {
    file: "kettlebell-sumo-squat.jpg",
    description: "ตั้งเท้ากว้างและถือเคตเทิลเบลห้อยระหว่างขา ย่อลงโดยเข่าชี้ตามปลายเท้า",
  },
  "207DC636": {
    file: "frog-jumps.jpg",
    description: "ย่อลงกว้างให้นิ้วแตะพื้น แล้วดีดตัวขึ้นโดยให้แขนชี้ลงระหว่างขา",
  },
  "A01BE509": {
    file: "elbow-to-knee.jpg",
    description: "นอนหงายไขว่ข้อเท้าเหนือเข่า ยกสะบักและหมุนศอกฝั่งตรงข้ามเข้าหาเข่าที่ยก",
  },
  "B9380898": {
    file: "dead-hang.jpg",
    description: "คว่ำมือจับบาร์เหนือศีรษะ โหนแขนตรงโดยให้เท้าพ้นพื้นและตัวนิ่ง",
  },
  "7DA843A3": {
    file: "downward-dog.jpg",
    description: "กดมือและเท้าลงพื้น ดันสะโพกขึ้นเป็นตัว V คว่ำ โดยให้หลังยาว",
  },
  "F21D5693": {
    file: "chest-supported-dumbbell-y-raise.jpg",
    description: "นอนคว่ำพิงอกบนม้าเอียง ยกดัมเบลข้างละข้างเฉียงไปด้านหน้าเป็นรูปตัว Y",
  },
  "D928C232": {
    file: "weighted-crunch.jpg",
    description: "ถือแผ่นน้ำหนักแนบอก ยกสะบักขึ้นเล็กน้อยโดยให้หลังล่างแนบพื้น",
  },
  "F1E57334": {
    file: "dumbbell-row.jpg",
    description: "ค้ำมือและเข่าข้างเดียวบนม้านั่ง ดึงดัมเบลอีกข้างเข้าหาสะโพกโดยไม่หมุนตัว",
  },
  "BB792A36": {
    file: "burpee.jpg",
    description: "จากตำแหน่งวิดพื้นต่ำ ดึงเท้ากลับใต้ตัว แล้วกระโดดเหยียดแขนขึ้น",
  },
  "10D76E8F": {
    file: "clap-push-ups.jpg",
    description: "ลดอกลงใกล้พื้นแล้วดันให้มือพ้นพื้นและตบมือใต้ลำตัว",
  },
  "5BFF35BA": {
    file: "assisted-pistol-squat.jpg",
    description: "จับหลักช่วยทรงตัว ย่อขาข้างที่ลงน้ำหนักโดยเหยียดอีกขาไปข้างหน้า",
  },
  "D39EC9EB": {
    file: "dumbbell-curtsy-lunge.jpg",
    description: "ถือดัมเบลข้างตัว ก้าวเท้าข้างหนึ่งไขว้ไปด้านหลัง แล้วลดเข่าหลัง",
  },
  "914F3A96": {
    file: "chest-supported-incline-dumbbell-row.jpg",
    description: "นอนคว่ำแนบอกบนม้าเอียง ปล่อยดัมเบลลง แล้วดึงศอกถอยชิดลำตัว",
  },
  "B582299E": {
    file: "chest-supported-dumbbell-reverse-fly.jpg",
    description: "นอนคว่ำแนบอกบนม้าเอียง ยกแขนกางออกด้านข้างโดยงอศอกเล็กน้อย เน้นไหล่หลัง",
  },
  "A57D38D5": {
    file: "floor-triceps-dip.jpg",
    description: "ค้ำมือด้านหลังบนพื้น เท้าวางราบ งอศอกลดสะโพกแล้วดันขึ้น เน้นหลังแขน",
  },
  "B3B1D947": {
    file: "bear-crawl.jpg",
    description: "ค้ำมือและปลายเท้า ลอยเข่าเหนือพื้น แล้วคลานโดยสลับมือกับเท้าคนละข้าง",
  },
  "F6948F17": {
    file: "dumbbell-frog-pumps.jpg",
    description: "นอนหงายประกบฝ่าเท้า วางดัมเบลบนร่องสะโพก แล้วดันสะโพกขึ้น เน้นก้น",
  },
  "32C4D4A2": {
    file: "cross-body-hammer-curl.jpg",
    description: "ถือดัมเบลแนวตั้งชิดต้นขา แล้วงอศอกยกมือเฉียงเข้าหาหน้าอกฝั่งตรงข้าม",
  },
  "6575F52D": {
    file: "diamond-push-up.jpg",
    description: "ค้ำพื้นให้ปลายนิ้วชิดเป็นรูปเพชรใต้อก งอศอกลดตัวก่อนดันขึ้น เน้นหลังแขน",
  },
  "F72FA239": {
    file: "dumbbell-squeeze-press.jpg",
    description: "นอนบนม้านั่ง บีบดัมเบลสองลูกให้ชิดกันขณะดันขึ้นจากหน้าอก",
  },
  "5F4E6DD3": {
    file: "dumbbell-deadlift.jpg",
    description: "พับสะโพกจับดัมเบลข้างเท้าทั้งสองข้าง แล้วเหยียดสะโพกและเข่าขึ้นยืน เน้นก้นและหลังขา",
  },
  "BC3492DA": {
    file: "iso-lateral-high-row.jpg",
    description: "นั่งแนบแผ่นรองอก เหยียดแขนขึ้นไปข้างหน้า แล้วดึงด้ามอิสระลงเฉียงเข้าหาลำตัว เน้นกล้ามปีก",
  },
  "F51D9080": {
    file: "ball-slams.jpg",
    description: "ยืนถือเมดิซีนบอลเหนือศีรษะ แล้วพับสะโพกและทุ่มบอลลงพื้นด้านหน้า",
  },
  "2AF8B552": {
    file: "fire-hydrant.jpg",
    description: "ค้ำมือและเข่า กางเข่าข้างหนึ่งออกโดยคงมุมเข่าและแนวสะโพก เน้นก้นด้านข้าง",
  },
  "022DF610": {
    file: "bodyweight-sit-up.jpg",
    description: "นอนชันเข่า กอดอก แล้วม้วนลำตัวขึ้นจนเป็นท่านั่ง เน้นกล้ามหน้าท้อง",
  },
  "9237BA12": {
    file: "weighted-sit-up.jpg",
    description: "นอนชันเข่า กอดแผ่นน้ำหนักไว้หน้าอก แล้วม้วนลำตัวจนเป็นท่านั่ง เน้นกล้ามหน้าท้อง",
  },
  "9273BA17": {
    file: "rope-straight-arm-pulldown.jpg",
    description: "จับปลายเชือกสองข้าง ดึงลงมาถึงต้นขาโดยคงมุมศอก เน้นกล้ามปีก",
  },
  "6FCD7755": {
    file: "bodyweight-chest-dip.jpg",
    description: "ค้ำบนราวคู่ โน้มตัวไปหน้าเล็กน้อย แล้วงอศอกลดตัวก่อนดันขึ้น เน้นกล้ามอก",
  },
  "CC016611": {
    file: "bodyweight-clamshell.jpg",
    description: "นอนตะแคงงอเข่า ให้เท้ายังแตะกันขณะเปิดเข่าบน เน้นกล้ามก้นด้านข้าง",
  },
  "567FB505": {
    file: "supine-heel-taps.jpg",
    description: "นอนชันเข่า ยกสะบักเล็กน้อยแล้วเอื้อมมือแตะส้นเท้าข้างเดียวกัน เน้นหน้าท้องด้านข้าง",
  },
  "D20D7BBE": {
    file: "sumo-barbell-deadlift.jpg",
    description: "ตั้งเท้ากว้าง จับบาร์ระหว่างเข่า แล้วเหยียดเข่าและสะโพกพร้อมกัน ใช้ก้นและต้นขาด้านใน",
  },
  "C8706C80": {
    file: "wall-sit.jpg",
    description: "ไถลหลังลงตามผนังจนต้นขาเกือบขนานพื้น แล้วค้างไว้ เน้นต้นขาด้านหน้า",
  },
  "7952B5CD": {
    file: "reverse-crunch.jpg",
    description: "นอนหงายงอเข่าแล้วม้วนเชิงกรานให้ก้นลอยจากพื้นเล็กน้อย เน้นหน้าท้อง",
  },
  "987234AB": {
    file: "floor-glute-kickback.jpg",
    description: "ค้ำมือและเข่า แล้วยกต้นขาข้างหนึ่งไปด้านหลังโดยยังงอเข่า เน้นก้นข้างที่ยก",
  },
  "D57C2EC7": {
    file: "barbell-hip-thrust.jpg",
    description: "พาดหลังส่วนบนบนม้านั่ง วางบาร์ที่ร่องสะโพก แล้วดันสะโพกขึ้นจนลำตัวเป็นแนวตรงถึงเข่า เน้นก้น",
  },
  "1B2B1E7C": {
    file: "bodyweight-pull-up.jpg",
    description: "โหนบาร์แบบคว่ำมือจากท่าแขนเหยียด แล้วดึงตัวจนคางพ้นบาร์ เน้นกล้ามปีก",
  },
  "D0C4A899": {
    file: "single-arm-cable-row.jpg",
    description: "ยืนเท้าเหลื่อมแล้วดึงด้ามเคเบิลมือเดียวเข้าข้างลำตัว เน้นหลังส่วนบนข้างที่ดึง",
  },
  "E9E4089F": {
    file: "assisted-chest-dip.jpg",
    description: "คุกเข่าบนแป้นช่วย โน้มตัวไปหน้าเล็กน้อย แล้วงอและเหยียดศอกบนบาร์คู่ เน้นอก",
  },
  "B140095E": {
    file: "one-arm-push-up.jpg",
    description: "แยกเท้ากว้าง ค้ำพื้นด้วยมือเดียว อีกมืออยู่ด้านหลัง งอศอกลดอกแล้วดันกลับ เน้นอกและหลังแขน",
  },
  "18487FA7": {
    file: "decline-dumbbell-bench-press.jpg",
    description: "นอนบนม้านั่งลาดลง ล็อกข้อเท้ากับลูกกลิ้ง แล้วดันดัมเบลเหนืออก เน้นกล้ามอก",
  },
  "425805F4": {
    file: "inverted-row.jpg",
    description: "จับบาร์ที่ยึดอยู่เหนืออก แล้วดึงลำตัวขึ้นโดยคงแนวจากไหล่ถึงส้นเท้า เน้นหลังส่วนบน",
  },
  "D3E2AB55": {
    file: "incline-dumbbell-chest-fly.jpg",
    description: "พิงม้านั่งเอียงแล้วเปิดและหุบแขนเป็นแนวโค้งโดยคงมุมศอก เน้นอกส่วนบน",
  },
  "818BA121": {
    file: "barbell-reverse-lunge.jpg",
    description: "วางบาร์บนบ่าส่วนบน ก้าวขาถอยหลังแล้วลดเข่าลง โดยคงเท้าหน้าเต็มพื้น เน้นต้นขาด้านหน้า",
  },
  "947DAC23": {
    file: "close-grip-push-up.jpg",
    description: "วางมือชิดใต้หน้าอกและงอศอกแนบลำตัวขณะลดอก เน้นอกและหลังแขน",
  },
  "67280085": {
    file: "dumbbell-pullover.jpg",
    description: "นอนบนม้านั่ง ถือดัมเบลสองมือ เหยียดแขนเป็นแนวโค้งจากเหนืออกไปด้านหลังศีรษะ เน้นกล้ามปีก",
  },
  "29083183": {
    file: "chin-up.jpg",
    description: "โหนบาร์แบบหงายมือแล้วดึงตัวจนคางพ้นบาร์ เน้นกล้ามปีกและหน้าแขน",
  },
  "35B51B87": {
    file: "close-grip-barbell-bench-press.jpg",
    description: "นอนดันบาร์เบลโดยจับกว้างประมาณไหล่และเก็บศอกเข้าข้างลำตัว เน้นหลังแขน",
  },
  "5046D0A9": {
    file: "cross-arm-front-squat.jpg",
    description: "วางบาร์บนหน้าไหล่ ไขว้แขนประคองแล้วนั่งย่อโดยยกศอกไว้ เน้นต้นขาด้านหน้า",
  },
  "C3BCABB3": {
    file: "seated-cable-row-wide-grip-front.jpg",
    description: "นั่งดึงบาร์ยาวแบบคว่ำมือกว้าง ให้ศอกทั้งสองถอยพร้อมกัน เน้นกล้ามเนื้อระหว่างสะบัก",
  },
  "797F0782": {
    file: "dumbbell-upright-row.jpg",
    description: "ยืนดึงดัมเบลสองข้างขึ้นด้านหน้าโดยให้ศอกกางออก เน้นกล้ามไหล่ด้านข้าง",
  },
  "50DFDFAB": {
    file: "incline-barbell-bench-press.jpg",
    description: "นอนพิงม้านั่งเอียงแล้วดันบาร์เบลจากอกส่วนบนขึ้นด้านบน เน้นกล้ามอกส่วนบน",
  },
  "D04AC939": {
    file: "barbell-back-squat.jpg",
    description: "วางบาร์บนบ่าส่วนบนแล้วย่อเข่าพร้อมสะโพก โดยคงเท้าเต็มพื้น เน้นต้นขาด้านหน้าและก้น",
  },
  "12017185": {
    file: "flat-dumbbell-chest-fly.jpg",
    description: "นอนบนม้านั่งราบ เปิดแขนออกด้านข้างโดยงอศอกเล็กน้อย แล้วพาดัมเบลเข้าหากันเหนืออก เน้นกล้ามอก",
  },
  "A5AC6449": {
    file: "barbell-bicep-curl.jpg",
    description: "ยืนจับบาร์เบลหงายมือแล้วงอศอกยกบาร์ โดยให้ต้นแขนอยู่ข้างลำตัว เน้นหน้าแขน",
  },
  "C6272009": {
    file: "conventional-barbell-deadlift.jpg",
    description: "จับบาร์จากพื้นแล้วเหยียดเข่ากับสะโพกจนยืนตรง เน้นก้นและต้นขาด้านหลัง",
  },
  "FAB6EB2F": {
    file: "dumbbell-preacher-curl.jpg",
    description: "แนบต้นแขนกับแท่นลาดแล้วงอศอกยกดัมเบลข้างเดียว เน้นกล้ามหน้าแขน",
  },
  "D82EA543": {
    file: "kneeling-band-pulldown.jpg",
    description: "คุกเข่าหันหน้าเข้าหาจุดยึดยางด้านบน แล้วดึงศอกลงข้างลำตัว เน้นกล้ามปีก",
  },
  "79D0BB3A": {
    file: "flat-barbell-bench-press.jpg",
    description: "นอนบนม้านั่งราบแล้วดันบาร์เบลจากอกขึ้นด้านบน ขณะวางเท้าเต็มพื้น เน้นกล้ามอก",
  },
  "C284D923": {
    file: "reverse-lunge.jpg",
    description: "ก้าวขาไปด้านหลังแล้วย่อตัว โดยให้เท้าหน้ายังวางเต็มพื้น เน้นต้นขาด้านหน้า",
  },
  "062AB91A": {
    file: "seated-calf-raise.jpg",
    description: "นั่งให้แป้นพาดต้นขา แล้วยกส้นขึ้นโดยให้หน้าเท้าวางบนแป้น เน้นกล้ามน่อง",
  },
  "F1D60854": {
    file: "seated-cable-row-bar-grip.jpg",
    description: "นั่งดึงบาร์ตรงที่จับกว้างเท่าไหล่เข้าหาท้อง เน้นหลังส่วนบน",
  },
  "3601968B": {
    file: "flat-dumbbell-bench-press.jpg",
    description: "นอนบนม้านั่งราบแล้วดันดัมเบลสองข้างขึ้นเหนืออก เน้นกล้ามอก",
  },
  "046E25A2": {
    file: "reverse-grip-lat-pulldown.jpg",
    description: "นั่งดึงบาร์เคเบิลแบบจับหงายลงด้านหน้าอก เน้นกล้ามปีก",
  },
  "E3EDA509": {
    file: "side-plank.jpg",
    description: "ค้ำตัวด้วยศอกด้านล่างแล้วยกสะโพกให้ลำตัวเป็นแนวตรง เน้นกล้ามหน้าท้องด้านข้าง",
  },
  "2EE45F81": {
    file: "single-arm-lat-pulldown.jpg",
    description: "นั่งดึงด้ามเคเบิลมือเดียวจากเหนือศีรษะลงข้างลำตัว เน้นกล้ามปีกข้างที่ดึง",
  },
  "23A48484": {
    file: "kneeling-cable-crunch.jpg",
    description: "คุกเข่าจับเชือกข้างศีรษะแล้วม้วนลำตัวเข้าหาเชิงกราน เน้นกล้ามหน้าท้อง",
  },
  "128A2381": {
    file: "bodyweight-step-up.jpg",
    description: "ก้าวขึ้นกล่องด้วยเท้าที่วางเต็มแป้น ใช้ต้นขาด้านหน้าและก้น",
  },
  "CC55119B": {
    file: "cable-pallof-press.jpg",
    description: "ยืนหันข้างให้รอก เหยียดมือออกด้านหน้าโดยต้านแรงหมุนของสาย เน้นแกนกลาง",
  },
  "09C9F635": {
    file: "lying-leg-raise.jpg",
    description: "นอนหงายแล้วยกขาคู่โดยคุมหลังล่างให้อยู่กับพื้น ใช้กล้ามหน้าท้องประคองลำตัว",
  },
  "D2387AB1": {
    file: "straight-arm-lat-pulldown.jpg",
    description: "ยืนดึงบาร์จากรอกสูงเข้าหาต้นขาโดยรักษามุมศอก เน้นกล้ามปีก",
  },
  "05293BCA": {
    file: "dumbbell-sumo-squat.jpg",
    description: "ยืนเท้ากว้างถือดัมเบลระหว่างขา แล้วย่อโดยให้เข่าตามแนวปลายเท้า เน้นต้นขาด้านหน้า",
  },
  "BF6ECE89": {
    file: "dumbbell-step-up.jpg",
    description: "ถือดัมเบลสองข้างแล้วก้าวขึ้นกล่องด้วยเท้าที่วางเต็มแป้น เน้นต้นขาด้านหน้า",
  },
  "A69FF221": {
    file: "arnold-dumbbell-press.jpg",
    description: "เริ่มถือดัมเบลหน้าไหล่แบบหันฝ่ามือเข้าหาตัว แล้วหมุนฝ่ามือออกขณะดันขึ้น เน้นไหล่",
  },
  "473CF5B8": {
    file: "lever-lat-pulldown.jpg",
    description: "นั่งดึงแขนคานของเครื่องจากเหนือศีรษะลงพร้อมกัน เน้นกล้ามปีก",
  },
  "50C613D0": {
    file: "farmers-walk.jpg",
    description: "เดินตัวตรงโดยถือน้ำหนักข้างลำตัวทั้งสองมือ ใช้กล้ามจับของท่อนแขนและบ่าประคองน้ำหนัก",
  },
  "FFDA283B": {
    file: "dumbbell-reverse-lunge.jpg",
    description: "ถือดัมเบลสองข้างแล้วก้าวถอยหลังและย่อตัว เน้นต้นขาด้านหน้าของขาที่รับน้ำหนัก",
  },
  "B5D3A742": {
    file: "dumbbell-bulgarian-split-squat.jpg",
    description: "วางเท้าหลังบนม้านั่ง ถือดัมเบลสองข้าง แล้วงอเข่าหน้าเพื่อลดตัว เน้นต้นขาด้านหน้า",
  },
  "F49E31D6": {
    file: "mountain-climber.jpg",
    description: "ค้ำมือในท่าแพลงก์สูง แล้วดึงเข่าเข้าหาอกสลับข้าง ใช้แกนกลางคุมลำตัว",
  },
  "07B38369": {
    file: "incline-dumbbell-bench-press.jpg",
    description: "นอนพิงม้านั่งเอียงแล้วดันดัมเบลคู่จากอกส่วนบนขึ้นด้านบน เน้นอกส่วนบน",
  },
  "BB83BDDE": {
    file: "bodyweight-russian-twist.jpg",
    description: "นั่งเอนตัวเล็กน้อย ประสานมือแล้วหมุนลำตัวสลับด้าน ใช้กล้ามหน้าท้องด้านข้าง",
  },
  "6DA40660": {
    file: "standing-dumbbell-calf-raise.jpg",
    description: "ถือดัมเบลสองข้างแล้วเขย่งขึ้นลงด้วยข้อเท้า เน้นกล้ามน่อง",
  },
  "1DF4A847": {
    file: "chest-supported-seated-row.jpg",
    description: "นั่งให้อกแนบแผ่นรองแล้วดึงด้ามเข้าหาลำตัว เน้นหลังส่วนบนและกล้ามปีก",
  },
  "0EB695C9": {
    file: "horizontal-leg-press.jpg",
    description: "ใช้เท้าสองข้างดันแป้นเครื่องแนวนอนโดยให้หลังพิงเบาะ เน้นต้นขาด้านหน้า",
  },
  "BE640BA0": {
    file: "cable-face-pull.jpg",
    description: "ดึงเชือกเคเบิลแยกออกข้างใบหน้าโดยยกศอกระดับไหล่ เน้นไหล่หลัง",
  },
  "11A123F3": {
    file: "seated-machine-leg-curl.jpg",
    description: "นั่งล็อกต้นขาไว้กับแป้นแล้วงอเข่าดึงลูกกลิ้งลงใต้เบาะ เน้นต้นขาด้านหลัง",
  },
  "4B4BF8C2": {
    file: "assisted-triceps-dip.jpg",
    description: "คุกเข่าบนแป้นช่วยของเครื่อง แล้วงอและเหยียดศอกบนราวคู่ เน้นหลังแขน",
  },
  "9237BAD1": {
    file: "machine-shoulder-press.jpg",
    description: "นั่งดันด้ามเครื่องจากระดับหูขึ้นเหนือศีรษะ เน้นกล้ามไหล่",
  },
  "72CFFAD5": {
    file: "stiff-legged-dumbbell-deadlift.jpg",
    description: "พับสะโพกถือดัมเบลสองข้างโดยงอเข่าเล็กน้อย เน้นต้นขาด้านหลัง",
  },
  "6AC96645": {
    file: "standing-dumbbell-shoulder-press.jpg",
    description: "ยืนดันดัมเบลคู่ขึ้นเหนือศีรษะ เน้นไหล่หน้าและด้านข้าง",
  },
  "3765684D": {
    file: "overhead-dumbbell-triceps-extension.jpg",
    description: "ยืนถือดัมเบลลูกเดียวสองมือ งอและเหยียดศอกเหนือศีรษะ เน้นหลังแขน",
  },
  "AF328E3D": {
    file: "machine-bicep-curl.jpg",
    description: "นั่งงอศอกยกมือจับเครื่องโดยวางต้นแขนแนบแป้น เน้นหน้าแขน",
  },
  "B8127AD1": {
    file: "lying-leg-curl.jpg",
    description: "นอนคว่ำแล้วงอเข่าดึงลูกกลิ้งเข้าหาก้น เน้นต้นขาด้านหลัง",
  },
  "6127A3AD": {
    file: "dumbbell-triceps-kickback.jpg",
    description: "ค้ำมือบนม้านั่งแล้วเหยียดศอกของแขนที่ถือดัมเบลไปด้านหลัง เน้นหลังแขน",
  },
  "E05C2C38": {
    file: "standing-machine-calf-raise.jpg",
    description: "ยืนเขย่งส้นบนแป้นเครื่องโดยให้เข่าอยู่ตำแหน่งเดิม เน้นกล้ามน่อง",
  },
  "B537D09F": {
    file: "dumbbell-forward-lunge.jpg",
    description: "ก้าวไปข้างหน้าแล้วย่อตัวโดยถือดัมเบลสองข้าง เน้นต้นขาด้านหน้า",
  },
  "C6C9B8A0": {
    file: "forearm-plank.jpg",
    description: "ค้ำตัวด้วยศอกและปลายเท้า จัดลำตัวให้ตรง เน้นกล้ามหน้าท้อง",
  },
  "DC59D143": {
    file: "side-lying-hip-abduction.jpg",
    description: "นอนตะแคงแล้วกางขาด้านบนโดยรักษาสะโพกซ้อนกัน เน้นกล้ามก้นด้านข้าง",
  },
  "9B13BA4B": {
    file: "kettlebell-sumo-high-pull.jpg",
    description: "ตั้งเท้ากว้าง ยืดขาและสะโพก แล้วดึงเคตเทิลเบลขึ้นด้านหน้า ใช้ต้นขา ก้น และบ่า",
  },
  "DCF3B31B": {
    file: "floor-crunch.jpg",
    description: "นอนชันเข่าแล้วม้วนไหล่ขึ้นเล็กน้อย โดยให้หลังล่างติดพื้น เน้นหน้าท้อง",
  },
  "FBF92739": {
    file: "incline-machine-chest-press.jpg",
    description: "นั่งพิงเบาะเอียงแล้วดันด้ามออกเฉียงขึ้น เน้นกล้ามอกส่วนบน",
  },
  "93A552C6": {
    file: "straight-bar-triceps-pushdown.jpg",
    description: "จับบาร์ตรงแบบคว่ำมือแล้วเหยียดศอกกดบาร์ลง เน้นกล้ามหลังแขน",
  },
  "BD0AD077": {
    file: "bird-dog-side.jpg",
    description: "ค้ำมือและเข่าบนพื้น แล้วเหยียดแขนกับขาคนละข้าง เน้นก้นข้างที่ยกและหลังล่าง",
  },
  "8BEBFED6": {
    file: "machine-hip-adduction.jpg",
    description: "นั่งหุบขาเข้าด้านในกับแป้นเครื่อง เน้นกล้ามต้นขาด้านใน",
  },
  "F4B4C6EE": {
    file: "machine-hip-abduction.jpg",
    description: "นั่งกางขาออกดันแป้นด้านนอกต้นขา เน้นกล้ามกางสะโพก",
  },
  "724CDE60": {
    file: "concentration-curl.jpg",
    description: "นั่งพิงต้นแขนกับต้นขาด้านในแล้วม้วนดัมเบลขึ้น เน้นกล้ามหน้าแขน",
  },
  "D8281C62": {
    file: "machine-rear-delt-fly.jpg",
    description: "นั่งหันเข้าพนักแล้วกางแขนออกระดับไหล่ เน้นกล้ามไหล่ด้านหลัง",
  },
  "6A8D3193": {
    file: "t-bar-row-chest-supported.jpg",
    description: "ดึงด้ามเครื่องทีบาร์เข้าหาลำตัวโดยให้อกแนบแผ่นรอง เน้นหลังส่วนบนและกล้ามปีก",
  },
  "2C37EC5E": {
    file: "assisted-pull-up.jpg",
    description: "ดึงตัวขึ้นโดยวางเข่าบนแผ่นรับน้ำหนักช่วย เน้นกล้ามปีก",
  },
  "B567DD46": {
    file: "dumbbell-reverse-curl.jpg",
    description: "ยืนม้วนดัมเบลด้วยการจับคว่ำ เน้นกล้ามหน้าแขนและท่อนแขน",
  },
  "23E92538": {
    file: "dumbbell-bent-over-row.jpg",
    description: "ก้มจากสะโพกแล้วดึงดัมเบลสองข้างเข้าหาลำตัว เน้นกล้ามหลังส่วนบนและปีก",
  },
  "EB43ADD4": {
    file: "machine-abdominal-crunch.jpg",
    description: "นั่งบนเครื่องแล้วงอลำตัวเข้าหาเชิงกราน เน้นกล้ามท้องด้านหน้า",
  },
  "D8911FC4": {
    file: "dead-bug.jpg",
    description: "นอนหงายแล้วเหยียดแขนและขาคนละข้างสลับกัน เน้นกล้ามหน้าท้อง",
  },
  "4E5257DE": {
    file: "close-grip-lat-pulldown.jpg",
    description: "นั่งดึงด้ามวีจากเหนือศีรษะลงด้านหน้าอก เน้นกล้ามปีก",
  },
  "9DCE2D64": {
    file: "machine-chest-fly.jpg",
    description: "นั่งบนเครื่องเพกเดกแล้วพาแขนเข้าหากันด้านหน้าอก เน้นกล้ามอก",
  },
  "422B08F1": {
    file: "dumbbell-lateral-raise.jpg",
    description: "ยืนยกดัมเบลออกด้านข้างถึงระดับไหล่ เน้นกล้ามไหล่ด้านข้าง",
  },
  "68F8A292": {
    file: "lying-dumbbell-triceps-extension.jpg",
    description: "นอนบนม้านั่ง งอแล้วเหยียดศอกเพื่อยกดัมเบล เน้นกล้ามหลังแขน",
  },
  "F8A0FCCA": {
    file: "kettlebell-swing.jpg",
    description: "เหวี่ยงเคตเทิลเบลสองมือจากระหว่างขาขึ้นระดับอก เน้นก้นและต้นขาด้านหลัง",
  },
  "5E1A7777": {
    file: "forward-lunge.jpg",
    description: "ก้าวไปข้างหน้าแล้วย่อตัวด้วยน้ำหนักตัว เน้นกล้ามต้นขาด้านหน้าและมีก้นช่วย",
  },
  "7EB3F7C3": {
    file: "machine-chest-press.jpg",
    description: "นั่งดันมือจับเครื่องจากระดับอกไปข้างหน้า เน้นกล้ามอกโดยมีไหล่หน้าและหลังแขนช่วย",
  },
  "0393F233": {
    file: "seated-cable-row-v-grip.jpg",
    description: "นั่งดึงมือจับตัววีเข้าหาลำตัว เน้นกล้ามหลังส่วนบนและกล้ามปีก",
  },
  "C7973E0E": {
    file: "leg-press.jpg",
    description: "ดันแป้นเครื่องถีบขาเฉียงด้วยเท้าทั้งสองข้าง เน้นกล้ามต้นขาด้านหน้า",
    label: "ภาพสาธิตเครื่องถีบขาแบบเฉียง",
  },
  "6A6C31A5": {
    file: "lat-pulldown.jpg",
    description: "นั่งดึงบาร์กว้างจากเหนือศีรษะลงด้านหน้าอก เน้นกล้ามปีกด้านข้างหลัง",
  },
  "75A4F6C4": {
    file: "leg-extension.jpg",
    description: "นั่งเหยียดเข่าดันเบาะรองหน้าแข้งขึ้น เน้นกล้ามต้นขาด้านหน้า",
  },
  "94B7239B": {
    file: "triceps-pushdown.jpg",
    description: "ยืนกดเชือกเคเบิลโดยเหยียดข้อศอก เน้นกล้ามหลังแขน",
  },
  "CDA23948": {
    file: "glute-bridge.jpg",
    description: "นอนชันเข่าแล้วยกสะโพกขึ้นจนแนวลำตัวตรง เน้นกล้ามสะโพก",
  },
  "392887AA": {
    file: "push-up.jpg",
    description: "วิดพื้น จากท่าแขนตรงถึงงอศอกลดอก เน้นกล้ามอกและหลังแขน",
  },
  "756EE329": {
    file: "dumbbell-floor-press.jpg",
    description: "นอนพื้นดันดัมเบล จากข้อศอกแตะพื้นถึงเหยียดแขนเหนืออก เน้นกล้ามอก",
  },
  "A127DA73": {
    file: "goblet-squat.jpg",
    description: "ยืนถือเคตเทิลเบลชิดอกแล้วย่อตัว กล้ามต้นขาด้านหน้าเป็นสีส้ม",
    caption: "ต้นขาด้านหน้าทำงานหลัก ส่วนไหล่ หน้าแขน และท่อนแขนช่วยประคองเคตเทิลเบล",
  },
  "7E3BC8B6": {
    file: "hammer-curl.jpg",
    description: "ยกดัมเบลแบบค้อน ฝ่ามือหันเข้าหากัน เน้นกล้ามหน้าแขนและท่อนแขน",
  },
  "37FCC2BB": {
    file: "seated-dumbbell-curl.jpg",
    description: "ท่านั่งงอแขนยกดัมเบล จากแขนลู่ข้างตัว ยกขึ้น ยกสุด แล้วลดลง",
    caption: "ภาพสาธิตท่านั่ง ซึ่งเป็นรูปแบบหนึ่งของ Dumbbell Bicep Curl",
    label: "ภาพสาธิตแบบนั่ง",
  },
};
