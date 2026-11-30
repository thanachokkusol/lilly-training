type AnatomyGuide = {
  file: string;
  description: string;
  caption?: string;
  label?: string;
};

export const anatomyGuides: Readonly<Partial<Record<string, AnatomyGuide>>> = {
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
