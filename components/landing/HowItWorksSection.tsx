"use client";

import { motion } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon, Building02Icon, EyeIcon } from "@hugeicons/core-free-icons";

const steps = [
  {
    icon: Search01Icon,
    num: "01",
    title: "Qidiring",
    desc: "Rayon va mehmonlar sonini kiriting. Sizga mos to'yxonalarni ko'ring.",
    color: "text-rose-500 bg-rose-50",
  },
  {
    icon: Building02Icon,
    num: "02",
    title: "Tanlang",
    desc: "Narx, xizmatlar va suratlarni taqqoslang. Eng yaxshisini tanlang.",
    color: "text-blue-500 bg-blue-50",
  },
  {
    icon: EyeIcon,
    num: "03",
    title: "To'y qiling",
    desc: "Onlayn bron qiling va xotirjam bo'ling. Biz qolganini hal qilamiz.",
    color: "text-purple-500 bg-purple-50",
  },
];

export default function HowItWorksSection() {
  return (
    <section className="py-24 px-4 bg-gradient-to-b from-white to-rose-50/30">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Qanday ishlaydi?</h2>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">
            Uch oddiy qadamda orzuingizdagi to&apos;yxonani bron qiling
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 relative">
          {/* Connecting line */}
          <div className="hidden md:block absolute top-10 left-[22%] right-[22%] h-px bg-gradient-to-r from-rose-200 via-blue-200 to-purple-200 z-0" />

          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="relative z-10 text-center group"
            >
              <div className="inline-flex items-center justify-center mb-5">
                <div className={`w-20 h-20 rounded-2xl flex items-center justify-center ${step.color} group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
                  <HugeiconsIcon icon={step.icon} size={36} color="currentColor" />
                </div>
              </div>
              <div className="text-xs font-bold text-gray-300 tracking-widest mb-2">{step.num}</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{step.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed max-w-xs mx-auto">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
