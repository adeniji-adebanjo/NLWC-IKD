"use client";

import React, { useState } from "react";
import PageHeader from "@/components/shared/PageHeader";
import SectionContainer from "@/components/shared/SectionContainer";
import { m as motion } from "framer-motion";
import {
  Send,
  User,
  Mail,
  Phone,
  MapPin,
  Heart,
  CheckCircle2,
  Users,
  Flame,
} from "lucide-react";

export default function WelcomePage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const fullName = formData.get("fullName");
    const phone = formData.get("phone");
    const email = formData.get("email");
    const address = formData.get("address");
    const bornAgain = formData.get("bornAgain");
    const holyGhost = formData.get("holyGhost");
    const invitedBy = formData.get("invitedBy");
    const pageUrl = window.location.href;

    const message = `Hello NLWC Ikorodu Welcome Team, I am a first-time guest!\n\n*Name:* ${fullName}\n*Phone:* ${phone}\n*Email:* ${email}\n*Address:* ${address}\n*Born Again:* ${bornAgain}\n*Holy Ghost Baptized (Speaking in tongues):* ${holyGhost}\n*Invited By:* ${invitedBy}\n\n*Sent from:* ${pageUrl}`;
    window.open(
      `https://wa.me/2348137436770?text=${encodeURIComponent(message)}`,
      "_blank",
    );

    setSubmitted(true);
    setLoading(false);
  };

  if (submitted) {
    return (
      <div className="bg-paper min-h-screen">
        <PageHeader
          title="Welcome Home!"
          subtitle="We are so glad you joined us today."
          backgroundImage="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=2069&auto=format&fit=crop"
        />
        <SectionContainer className="bg-paper">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative max-w-2xl mx-auto p-10 sm:p-14 rounded-sm bg-white border border-ink/10 text-center space-y-6"
          >
            <div className="w-20 h-20 rounded-full border border-primary/40 flex items-center justify-center text-primary mx-auto mb-4">
              <CheckCircle2 className="w-9 h-9" strokeWidth={1.5} />
            </div>
            <h2 className="font-display text-4xl text-ink">
              Details <em className="italic text-primary">Received</em>!
            </h2>
            <p className="text-base md:text-lg text-ink/65 leading-relaxed">
              Thank you for sharing your details with us. Someone from our
              welcome team will reach out to you shortly. We hope you enjoy the
              rest of our service!
            </p>
            <div className="pt-4 border-t border-dashed border-ink/15">
              <button
                onClick={() => window.history.back()}
                className="h-12 px-8 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink transition-colors"
              >
                Back to Stream
              </button>
            </div>
          </motion.div>
        </SectionContainer>
      </div>
    );
  }

  return (
    <div className="bg-paper min-h-screen">
      <PageHeader
        title="First Time Here?"
        subtitle="You are a special guest and we would love to know you better."
        backgroundImage="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=2069&auto=format&fit=crop"
      />

      <SectionContainer className="bg-paper">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-[1fr_550px] gap-12 lg:gap-20 items-start">
          {/* Welcome Message Column */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div className="space-y-4">
              <span className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-ink/55">
                <span className="h-px w-8 bg-primary" />
                You are welcome
              </span>
              <h2 className="font-display text-4xl md:text-6xl text-ink leading-[1.05]">
                We are <em className="text-primary italic">honored</em> to have
                you join us.
              </h2>
              <p className="text-base md:text-lg text-ink/65 leading-relaxed">
                At New and Living Way Church, we believe there are no accidents
                in the kingdom of God. Your presence today is a blessing to us,
                and we want to ensure you feel right at home.
              </p>
            </div>

            <div className="border-t border-ink/10">
              {[
                {
                  icon: <Heart className="w-5 h-5" />,
                  title: "Personal Connection",
                  desc: "We'd love to pray for you and support your spiritual journey.",
                },
                {
                  icon: <CheckCircle2 className="w-5 h-5" />,
                  title: "Stay Informed",
                  desc: "Get updates about upcoming events and special programs.",
                },
              ].map((benefit, i) => (
                <div key={i} className="flex gap-5 py-6 border-b border-ink/10">
                  <div className="w-11 h-11 rounded-full border border-ink/15 flex items-center justify-center text-primary shrink-0">
                    {benefit.icon}
                  </div>
                  <div>
                    <h4 className="font-display text-xl text-ink">
                      {benefit.title}
                    </h4>
                    <p className="mt-1 text-sm text-ink/60 leading-relaxed">
                      {benefit.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Form Column */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="relative"
          >
            <div className="relative p-7 sm:p-10 rounded-sm bg-white border border-ink/10">
              <span
                aria-hidden
                className="absolute left-0 top-0 h-0.5 w-24 bg-primary"
              />
              <h3 className="font-display text-3xl text-ink">
                Tell us about <em className="italic text-primary">you</em>
              </h3>
              <p className="mt-2 mb-8 text-sm text-ink/55">
                All fields are required. Submitting opens WhatsApp with your
                details.
              </p>
              <form onSubmit={handleSubmit} className="space-y-7">
                <div className="grid sm:grid-cols-2 gap-7">
                  <div className="space-y-2">
                    <label
                      htmlFor="welcome-fullName"
                      className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55 flex items-center gap-2"
                    >
                      <User className="w-3.5 h-3.5 text-primary" /> Full Name
                    </label>
                    <input
                      id="welcome-fullName"
                      name="fullName"
                      required
                      type="text"
                      placeholder="John Abiodun"
                      className="w-full h-12 px-0 rounded-none border-0 border-b-2 border-ink/15 bg-transparent font-display text-lg text-ink placeholder:text-ink/30 focus:outline-none focus:border-primary transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="welcome-phone"
                      className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55 flex items-center gap-2"
                    >
                      <Phone className="w-3.5 h-3.5 text-primary" /> Phone
                      Number
                    </label>
                    <input
                      id="welcome-phone"
                      name="phone"
                      required
                      type="tel"
                      placeholder="+234 123 456 789"
                      className="w-full h-12 px-0 rounded-none border-0 border-b-2 border-ink/15 bg-transparent font-display text-lg text-ink placeholder:text-ink/30 focus:outline-none focus:border-primary transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="welcome-email"
                    className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55 flex items-center gap-2"
                  >
                    <Mail className="w-3.5 h-3.5 text-primary" /> Email Address
                  </label>
                  <input
                    id="welcome-email"
                    name="email"
                    required
                    type="email"
                    placeholder="john@example.com"
                    className="w-full h-12 px-0 rounded-none border-0 border-b-2 border-ink/15 bg-transparent font-display text-lg text-ink placeholder:text-ink/30 focus:outline-none focus:border-primary transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="welcome-address"
                    className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55 flex items-center gap-2"
                  >
                    <MapPin className="w-3.5 h-3.5 text-primary" /> Residential
                    Address
                  </label>
                  <textarea
                    id="welcome-address"
                    name="address"
                    required
                    placeholder="Where are you joining us from?"
                    rows={3}
                    className="w-full p-4 rounded-sm border border-ink/15 bg-paper font-display text-lg text-ink placeholder:text-ink/30 focus:outline-none focus:border-primary transition-colors resize-none"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-7">
                  <div className="space-y-2">
                    <label
                      htmlFor="welcome-bornAgain"
                      className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55 flex items-center gap-2"
                    >
                      <Heart className="w-3.5 h-3.5 text-primary" /> Born Again?
                    </label>
                    <div className="relative">
                      <select
                        id="welcome-bornAgain"
                        name="bornAgain"
                        required
                        defaultValue=""
                        className="w-full h-12 px-0 pr-8 rounded-none border-0 border-b-2 border-ink/15 bg-transparent font-display text-lg text-ink placeholder:text-ink/30 focus:outline-none focus:border-primary transition-colors appearance-none cursor-pointer"
                      >
                        <option value="" disabled>
                          Select an option
                        </option>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                      <div className="absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none text-ink/40">
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M19 9l-7 7-7-7"
                          ></path>
                        </svg>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="welcome-holyGhost"
                      className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55 flex items-center gap-2"
                    >
                      <Flame className="w-3.5 h-3.5 text-primary" /> Holy Ghost
                      Baptized?
                    </label>
                    <div className="relative">
                      <select
                        id="welcome-holyGhost"
                        name="holyGhost"
                        required
                        defaultValue=""
                        className="w-full h-12 px-0 pr-8 rounded-none border-0 border-b-2 border-ink/15 bg-transparent font-display text-lg text-ink placeholder:text-ink/30 focus:outline-none focus:border-primary transition-colors appearance-none cursor-pointer"
                      >
                        <option value="" disabled>
                          Select an option
                        </option>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                      <div className="absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none text-ink/40">
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M19 9l-7 7-7-7"
                          ></path>
                        </svg>
                      </div>
                    </div>
                    <p className="font-display text-sm italic text-ink/45 mt-1.5 leading-tight">
                      With the evidence of speaking in tongues
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="welcome-invitedBy"
                    className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55 flex items-center gap-2"
                  >
                    <Users className="w-3.5 h-3.5 text-primary" /> Who invited
                    you to church?
                  </label>
                  <input
                    id="welcome-invitedBy"
                    name="invitedBy"
                    required
                    type="text"
                    placeholder="Name of inviter, or 'Social Media', etc."
                    className="w-full h-12 px-0 rounded-none border-0 border-b-2 border-ink/15 bg-transparent font-display text-lg text-ink placeholder:text-ink/30 focus:outline-none focus:border-primary transition-colors"
                  />
                </div>

                <div className="pt-4">
                  <button
                    disabled={loading}
                    type="submit"
                    className="w-full h-14 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink transition-colors flex items-center justify-center gap-3 disabled:opacity-70"
                  >
                    {loading ? (
                      <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Submit My Details
                      </>
                    )}
                  </button>
                </div>

                <p className="border-t border-dashed border-ink/15 pt-5 text-center text-xs text-ink/45 px-4">
                  By submitting this form, you agree to allow our welcome team
                  to contact you. Your privacy is important to us.
                </p>
              </form>
            </div>
          </motion.div>
        </div>
      </SectionContainer>
    </div>
  );
}
