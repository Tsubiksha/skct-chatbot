import React from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Lock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import BrandLogo from "./BrandLogo";

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-blue-950 bg-skct-navy text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* College Branding & Contact */}
          <div className="space-y-4">
            <BrandLogo to="/" variant="dark" subtitle="Your Intelligent Campus Companion" />
            <p className="text-xs leading-relaxed text-slate-300/90">
              A publicly accessible AI campus companion designed to help students, parents,
              faculty, and prospective applicants find reliable answers grounded in Sri
              Krishna College of Technology&apos;s website.
            </p>
            <div className="space-y-2 pt-1 text-xs">
              <div className="flex items-start gap-2">
                <MapPin size={14} className="mt-0.5 shrink-0 text-skct-ice" />
                <span>
                  Sri Krishna College of Technology, Kovaipudur, Coimbatore – 641042,
                  Tamil Nadu, India
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} className="shrink-0 text-skct-ice" />
                <span>
                  <a href="tel:04222984567" className="hover:text-white">
                    0422-2984567
                  </a>
                  {" / "}
                  <a href="tel:04222984568" className="hover:text-white">
                    0422-2984568
                  </a>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="shrink-0 text-skct-ice" />
                <span>
                  <a href="mailto:info@skct.edu.in" className="hover:text-white">
                    info@skct.edu.in
                  </a>
                  {" · "}
                  <a href="mailto:principal@skct.edu.in" className="hover:text-white">
                    principal@skct.edu.in
                  </a>
                </span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Official SKCT Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <a
                  href="https://skct.edu.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  Official College Website <ExternalLink size={11} />
                </a>
              </li>
              <li>
                <a
                  href="https://skct.edu.in/about-us/institution/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  About the Institution <ExternalLink size={11} />
                </a>
              </li>
              <li>
                <a
                  href="https://skct.edu.in/admissions/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  Admissions Portal <ExternalLink size={11} />
                </a>
              </li>
              <li>
                <a
                  href="https://skct.edu.in/campus-tour/facilities/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  Campus Facilities &amp; Hostel <ExternalLink size={11} />
                </a>
              </li>
              <li>
                <a
                  href="https://skct.edu.in/about-us/events/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  Events &amp; Announcements <ExternalLink size={11} />
                </a>
              </li>
            </ul>
          </div>

          {/* Academic Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Academics &amp; Accreditations
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <a
                  href="https://skct.edu.in/academics/departments/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  Departments &amp; Programmes <ExternalLink size={11} />
                </a>
              </li>
              <li>
                <a
                  href="https://skct.edu.in/academics/academic-calendar/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  Academic Calendar <ExternalLink size={11} />
                </a>
              </li>
              <li>
                <a
                  href="https://skct.edu.in/accreditations/naac/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  NAAC, NBA &amp; IQAC <ExternalLink size={11} />
                </a>
              </li>
              <li>
                <a
                  href="https://skct.edu.in/rankings/nirf/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  NIRF &amp; IIC <ExternalLink size={11} />
                </a>
              </li>
            </ul>
          </div>

          {/* AI Assistant & Privacy */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              SKCT AI Assistant
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <Link to="/chat" className="transition-colors hover:text-white">
                  Ask SKCT AI (Open Chat)
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition-colors hover:text-white">
                  Optional Account Sign In
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 text-slate-400 transition-colors hover:text-white"
                >
                  <Lock size={11} />
                  Administrator Portal
                </Link>
              </li>
            </ul>

            <div className="mt-5 rounded-lg border border-white/10 bg-white/5 p-3 text-[11px] leading-relaxed text-slate-300">
              <div className="mb-1 flex items-center gap-1.5 font-semibold text-white">
                <ShieldCheck size={13} className="text-skct-ice" />
                Privacy &amp; Source Notice
              </div>
              Guest chats are isolated to your browser session. Always confirm
              official deadlines, fees, and notifications on{" "}
              <a
                href="https://skct.edu.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-white"
              >
                skct.edu.in
              </a>
              .
            </div>
          </div>
        </div>

        {/* Bottom Attribution Bar */}
        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <div>
            &copy; {new Date().getFullYear()} SKCT AI Assistant &middot; Grounded in public content from{" "}
            <a
              href="https://skct.edu.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-200 underline hover:text-white"
            >
              skct.edu.in
            </a>
            .
          </div>
          <div className="text-slate-400">
            Student Academic Project (AI &amp; DS, SKCT) &middot; Independent campus companion, not an officially endorsed portal.
          </div>
        </div>
      </div>
    </footer>
  );
}
