"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from "motion/react";
import type { Member, BlogPost, Event } from "@/lib/store/members";
import Nav from "@/components/Nav";
import Reveal from "@/components/motion/Reveal";
import Magnet from "@/components/motion/Magnet";
import Aurora from "@/components/motion/Aurora";
import CountUp from "@/components/motion/CountUp";
import SpotlightCard from "@/components/motion/SpotlightCard";
import TiltedCard from "@/components/motion/TiltedCard";
import ClickSpark from "@/components/motion/ClickSpark";
import { SplitText, BlurText, ShinyText } from "@/components/motion/TextFX";
import TaglineReveal from "@/components/motion/TaglineReveal";

interface HomeClientProps {
  members: Member[];
  blogs: BlogPost[];
  events: Event[];
}

interface PillarInfo {
  id: string;
  num: string;
  letter: string;
  rest: string;
  title: string;
  desc: string;
  keywords: string[];
  tools: string[];
  projects: { title: string; desc: string }[];
  overview: string;
}

const PILLARS_DATA: PillarInfo[] = [
  {
    id: "aiot",
    num: "01",
    letter: "A",
    rest: "IOT",
    title: "Artificial Intelligence of Things",
    desc: "Connecting the physical and digital worlds. Explore IoT, AI and intelligent systems that make life smarter.",
    keywords: ["SENSORS", "INTELLIGENCE", "CONNECTED", "REAL WORLD"],
    tools: ["ESP32 / Arduino", "Raspberry Pi", "TensorFlow Lite", "Edge Impulse", "MQTT / LoRaWAN", "OpenCV"],
    overview:
      "AIoT bridges real-world embedded sensors with on-device artificial intelligence. We design smart hardware that perceives, computes, and reacts autonomously in real time without relying solely on cloud latency.",
    projects: [
      {
        title: "Autonomous Environmental Sentry",
        desc: "Low-power mesh sensor nodes using ESP32 & LoRa with onboard anomaly detection for air and soil diagnostics.",
      },
      {
        title: "Edge Vision Smart Gate",
        desc: "Neural network acceleration on embedded hardware for real-time person & vehicle classification at low power.",
      },
    ],
  },
  {
    id: "robotics",
    num: "02",
    letter: "R",
    rest: "OBOTICS",
    title: "Robotics & Automation",
    desc: "Designing, building and deploying robots for real-world impact. From autonomous systems to human-robot collaboration.",
    keywords: ["BUILD", "AUTOMATE", "INNOVATE", "DEPLOY"],
    tools: ["ROS 2 (Humble)", "Gazebo / Isaac Sim", "SolidWorks", "Forward/Inverse Kinematics", "LiDAR SLAM", "Motor Drivers & CAN"],
    overview:
      "Robotics turns mathematical algorithms and mechanical design into tangible motion. From 6-DOF robotic arms to autonomous wheeled rovers navigating dynamic terrains, we build end-to-end robotic systems.",
    projects: [
      {
        title: "Autonomous Mobile Rover (AMR)",
        desc: "Custom chassis with 2D LiDAR SLAM, depth cameras, and Nav2 navigation stack for obstacle avoidance.",
      },
      {
        title: "6-Axis Articulated Robotic Arm",
        desc: "High-precision stepper & harmonic drive manipulator featuring computer-vision guided pick-and-place capabilities.",
      },
    ],
  },
  {
    id: "cloud",
    num: "03",
    letter: "C",
    rest: "LOUD",
    title: "Cloud & Infrastructure",
    desc: "Scalable infrastructure for innovation. Explore cloud computing, edge systems and tools that power the next generation of technology.",
    keywords: ["SCALE", "DEPLOY", "COLLABORATE", "ANYWHERE"],
    tools: ["Docker & Kubernetes", "AWS / Google Cloud", "Terraform / IaC", "FastAPI & Microservices", "CI/CD Pipelines", "Kafka & Grafana"],
    overview:
      "The Cloud domain engineers the resilient backbones, distributed databases, telemetry pipelines, and edge gateways that allow thousands of intelligent robots and IoT devices to synchronize instantly.",
    projects: [
      {
        title: "Fleet Management & Telemetry Hub",
        desc: "Real-time WebSocket and gRPC ingestion service capable of tracking distributed robotics telemetry and health.",
      },
      {
        title: "Serverless ML Inference Engine",
        desc: "Autoscaling containerized microservices deploying PyTorch and ONNX models on demand across edge and cloud.",
      },
    ],
  },
];

const AVATAR_COLORS = ["blue", "green", "yellow", "red"];
const TONE_CLASSES = ["tone-blue", "tone-green", "tone-yellow", "tone-red"];

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function PersonCard({ member, index }: { member: Member; index: number }) {
  const color = AVATAR_COLORS[index % AVATAR_COLORS.length];
  const tone = TONE_CLASSES[index % TONE_CLASSES.length];
  const initials = initialsOf(member.name);

  return (
    <div className="person-card person-card-core">
      <TiltedCard maxTilt={14} className="team-tilt">
      <div className={`team-avatar team-avatar-${color} team-avatar-small`}>
        <div className="team-avatar-inner">
          {member.photo ? (
            <img
              alt={member.name}
              loading="lazy"
              width="96"
              height="96"
              decoding="async"
              style={{ objectFit: "cover", width: "100%", height: "100%", borderRadius: "999px" }}
              src={member.photo}
            />
          ) : (
            <span
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                height: "100%",
                fontWeight: 800,
                fontSize: "28px",
                color: "#FFFFFF",
              }}
            >
              {initials}
            </span>
          )}
        </div>
      </div>
      </TiltedCard>
      <strong>{member.name}</strong>
      <small className={tone}>{member.role}</small>
    </div>
  );
}

export default function HomeClient({ members, blogs, events }: HomeClientProps) {
  const [activeModal, setActiveModal] = useState<PillarInfo | null>(null);
  const boardMembers = members.filter((member) => member.group === "board");
  const heads = members.filter((member) => member.group === "heads");
  const glowRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const robotY = useTransform(heroScroll, [0, 1], [0, reduceMotion ? 0 : 56]);
  const robotOpacity = useTransform(heroScroll, [0, 1], [1, 0.65]);

  function handleHeroMove(e: React.MouseEvent<HTMLElement>) {
    const glow = glowRef.current;
    if (!glow) return;
    const r = e.currentTarget.getBoundingClientRect();
    glow.style.left = `${e.clientX - r.left}px`;
    glow.style.top = `${e.clientY - r.top}px`;
  }

  return (
    <ClickSpark>
      <main id="top">
        {/* ============================== SITE HEADER ============================== */}
        <Nav />

        {/* ============================== HERO SECTION ============================== */}
        <section ref={heroRef} className="hero atom-hero" aria-labelledby="hero-title" onMouseMove={handleHeroMove}>
          <Aurora variant="light" />
          <div ref={glowRef} className="hero-cursor-glow" aria-hidden="true" style={{ left: "70%", top: "40%" }} />
          {/* Decorative orange squares */}
          <div className="deco-squares">
            <span className="deco-sq sq-1"></span>
            <span className="deco-sq sq-2"></span>
            <span className="deco-sq sq-3"></span>
            <span className="deco-sq sq-4"></span>
            <span className="deco-sq sq-5"></span>
            <span className="deco-sq sq-6"></span>
            <span className="deco-sq sq-7"></span>
            <span className="deco-sq sq-8"></span>
          </div>

          <div className="hero-inner atom-hero-inner">
            <div className="atom-hero-left">
              <p className="eyebrow">
                <i></i> ROBOTICS &middot; ARTIFICIAL INTELLIGENCE &middot; CLOUD
              </p>
              <h1 id="hero-title">
                <span className="hero-line">BUILDING</span>
                <span className="headline-blue italic hero-line">A SMARTER</span>
                <span className="hero-line">TOMORROW</span>
              </h1>
              <motion.p
                className="hero-copy"
                initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: 0.9, type: "spring", stiffness: 90, damping: 18 }}
              >
                Design, build, and deploy autonomous systems, IoT hardware, and cloud infrastructure at VIT Chennai. No experience needed.
              </motion.p>
              <motion.div
                className="hero-actions"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.05, type: "spring", stiffness: 110, damping: 18 }}
              >
                <Magnet>
                  <a className="button button-primary" href="/join">Join the Club &#8594;</a>
                </Magnet>
                <Magnet>
                  <a className="button button-outline" href="#departments">Explore More</a>
                </Magnet>
              </motion.div>
              <div className="stats">
                <div className="stat stat-blue"><strong><CountUp to={200} suffix="+" /></strong><span>Members</span></div>
                <div className="stat stat-red"><strong><CountUp to={15} suffix="+" /></strong><span>Projects</span></div>
                <div className="stat stat-yellow"><strong><CountUp to={10} suffix="+" /></strong><span>Events</span></div>
                <div className="stat stat-green"><strong>3</strong><span>Domains</span></div>
              </div>
            </div>

            <div className="atom-hero-right">
              <motion.div
                style={{ width: "100%", y: robotY, opacity: robotOpacity }}
              >
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 24, clipPath: "inset(10% 10% 10% 10% round 20px)" }}
                animate={{ opacity: 1, scale: 1, y: 0, clipPath: "inset(0% 0% 0% 0% round 20px)" }}
                transition={{ delay: 0.5, type: "spring", stiffness: 80, damping: 16 }}
                style={{ width: "100%" }}
              >
              <motion.div
                animate={reduceMotion ? undefined : { y: [0, -12, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              >
              <TiltedCard maxTilt={5}>
              <div className="hero-robot-wrap hero-robot-frame">
                <Image
                  alt="ATOM Robotics Club Robot"
                  src="/assets/robot-hero.png"
                  width={600}
                  height={800}
                  quality={95}
                  priority
                  className="hero-robot-img"
                  style={{ width: "100%", height: "auto", objectFit: "cover", aspectRatio: "3 / 4", objectPosition: "center 30%" }}
                />
              </div>
              </TiltedCard>
              </motion.div>
              </motion.div>
              </motion.div>
              <motion.a
                href="#about"
                className="scroll-cue"
                aria-label="Scroll to About section"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.8 }}
              >
                <span>Scroll</span>
                <span className="scroll-cue-line" />
              </motion.a>
            </div>
          </div>

        </section>

        {/* ============================== MARQUEE ============================== */}
        <div className="marquee" aria-label="Build, Deploy, Impact">
          <div className="marquee-track">
            <div className="marquee-copy" aria-hidden="false">
              <span className="marquee-item">BUILD<svg width="24" height="24" viewBox="0 -960 960 960" fill="none" xmlns="http://www.w3.org/2000/svg" className="material-symbols" aria-hidden="true" style={{ color: "var(--orange)" }}><path d="m393-165 279-335H492l36-286-253 366h154l-36 255Zm-73 85 40-280H160l360-520h80l-40 320h240L400-80h-80Zm154-396Z" fill="currentColor" /></svg></span>
              <span className="marquee-item">DEPLOY<svg width="24" height="24" viewBox="0 -960 960 960" fill="none" xmlns="http://www.w3.org/2000/svg" className="material-symbols" aria-hidden="true" style={{ color: "var(--orange)" }}><path d="M440-160v-326L336-382l-56-58 200-200 200 200-56 58-104-104v326h-80ZM160-440v-280h80v200h480v-200h80v280H160Z" fill="currentColor" /></svg></span>
              <span className="marquee-item">IMPACT<svg width="24" height="24" viewBox="0 -960 960 960" fill="none" xmlns="http://www.w3.org/2000/svg" className="material-symbols" aria-hidden="true" style={{ color: "var(--orange)" }}><path d="m323-245 157-94 157 95-42-178 138-120-182-16-71-168-71 167-182 16 138 120-42 178Zm-90 125 65-281L80-590l288-25 112-265 112 265 288 25-218 189 65 281-247-149-247 149Zm247-355Z" fill="currentColor" /></svg></span>
              <span className="marquee-item">BUILD<svg width="24" height="24" viewBox="0 -960 960 960" fill="none" xmlns="http://www.w3.org/2000/svg" className="material-symbols" aria-hidden="true" style={{ color: "var(--orange)" }}><path d="m393-165 279-335H492l36-286-253 366h154l-36 255Zm-73 85 40-280H160l360-520h80l-40 320h240L400-80h-80Zm154-396Z" fill="currentColor" /></svg></span>
              <span className="marquee-item">DEPLOY<svg width="24" height="24" viewBox="0 -960 960 960" fill="none" xmlns="http://www.w3.org/2000/svg" className="material-symbols" aria-hidden="true" style={{ color: "var(--orange)" }}><path d="M440-160v-326L336-382l-56-58 200-200 200 200-56 58-104-104v326h-80ZM160-440v-280h80v200h480v-200h80v280H160Z" fill="currentColor" /></svg></span>
              <span className="marquee-item">IMPACT<svg width="24" height="24" viewBox="0 -960 960 960" fill="none" xmlns="http://www.w3.org/2000/svg" className="material-symbols" aria-hidden="true" style={{ color: "var(--orange)" }}><path d="m323-245 157-94 157 95-42-178 138-120-182-16-71-168-71 167-182 16 138 120-42 178Zm-90 125 65-281L80-590l288-25 112-265 112 265 288 25-218 189 65 281-247-149-247 149Zm247-355Z" fill="currentColor" /></svg></span>
            </div>
            <div className="marquee-copy" aria-hidden="true">
              <span className="marquee-item">BUILD<svg width="24" height="24" viewBox="0 -960 960 960" fill="none" xmlns="http://www.w3.org/2000/svg" className="material-symbols" aria-hidden="true" style={{ color: "var(--orange)" }}><path d="m393-165 279-335H492l36-286-253 366h154l-36 255Zm-73 85 40-280H160l360-520h80l-40 320h240L400-80h-80Zm154-396Z" fill="currentColor" /></svg></span>
              <span className="marquee-item">DEPLOY<svg width="24" height="24" viewBox="0 -960 960 960" fill="none" xmlns="http://www.w3.org/2000/svg" className="material-symbols" aria-hidden="true" style={{ color: "var(--orange)" }}><path d="M440-160v-326L336-382l-56-58 200-200 200 200-56 58-104-104v326h-80ZM160-440v-280h80v200h480v-200h80v280H160Z" fill="currentColor" /></svg></span>
              <span className="marquee-item">IMPACT<svg width="24" height="24" viewBox="0 -960 960 960" fill="none" xmlns="http://www.w3.org/2000/svg" className="material-symbols" aria-hidden="true" style={{ color: "var(--orange)" }}><path d="m323-245 157-94 157 95-42-178 138-120-182-16-71-168-71 167-182 16 138 120-42 178Zm-90 125 65-281L80-590l288-25 112-265 112 265 288 25-218 189 65 281-247-149-247 149Zm247-355Z" fill="currentColor" /></svg></span>
              <span className="marquee-item">BUILD<svg width="24" height="24" viewBox="0 -960 960 960" fill="none" xmlns="http://www.w3.org/2000/svg" className="material-symbols" aria-hidden="true" style={{ color: "var(--orange)" }}><path d="m393-165 279-335H492l36-286-253 366h154l-36 255Zm-73 85 40-280H160l360-520h80l-40 320h240L400-80h-80Zm154-396Z" fill="currentColor" /></svg></span>
              <span className="marquee-item">DEPLOY<svg width="24" height="24" viewBox="0 -960 960 960" fill="none" xmlns="http://www.w3.org/2000/svg" className="material-symbols" aria-hidden="true" style={{ color: "var(--orange)" }}><path d="M440-160v-326L336-382l-56-58 200-200 200 200-56 58-104-104v326h-80ZM160-440v-280h80v200h480v-200h80v280H160Z" fill="currentColor" /></svg></span>
              <span className="marquee-item">IMPACT<svg width="24" height="24" viewBox="0 -960 960 960" fill="none" xmlns="http://www.w3.org/2000/svg" className="material-symbols" aria-hidden="true" style={{ color: "var(--orange)" }}><path d="m323-245 157-94 157 95-42-178 138-120-182-16-71-168-71 167-182 16 138 120-42 178Zm-90 125 65-281L80-590l288-25 112-265 112 265 288 25-218 189 65 281-247-149-247 149Zm247-355Z" fill="currentColor" /></svg></span>
            </div>
          </div>
        </div>

        {/* ============================== ABOUT SECTION ============================== */}
        <section className="content-section about" id="about">
          <div className="about-grid">
            <Reveal>
            <div>
              <p className="section-label section-label-red">{"// ABOUT THE CHAPTER"}</p>
              <h2><BlurText>a home for builders on campus.</BlurText></h2>
              <div className="section-wave wave-red"></div>
              <p className="body-copy">
                ATOM Robotics Club is a student-led robotics and technology community at VIT Chennai. We design, prototype, and build autonomous systems, robotic manipulators, IoT hardware, and intelligent software to solve real-world problems.
              </p>
            </div>
            </Reveal>
            <Reveal delay={0.15}>
            <div className="principles">
              <div>
                <svg width="24" height="24" viewBox="0 -960 960 960" fill="none" xmlns="http://www.w3.org/2000/svg" className="material-symbols" style={{ width: "30px", height: "30px", color: "var(--orange)" }}><path d="M475-140q5 0 11.5-2.5T497-149l337-338q13-13 19.5-29.67Q860-533.33 860-550q0-17-6.5-34T834-614L654-794q-13-13-30-19.5t-34-6.5q-16.67 0-33.33 6.5Q540-807 527-794l-18 18 81 82q13 14 23 32.5t10 40.5q0 38-29.5 67T526-525q-25 0-41.5-7.5t-30.19-21.34L381-627 200-446q-5 5-7 10.53-2 5.52-2 11.84 0 12.63 8.5 21.13 8.5 8.5 21.17 8.5 6.33 0 11.83-3t9.5-7l138-138 42 42-137 137q-5 5-7 11t-2 12q0 12 9 21t21 9q6 0 11.5-2.5t9.5-6.5l138-138 42 42-137 137q-4 4-6.5 10.33-2.5 6.34-2.5 12.67 0 12 9 21t21 9q6 0 11-2t10-7l138-138 42 42-138 138q-5 5-7 11t-2 11q0 14 8 22t22 8Zm.06 60Q442-80 416-104.5t-31-60.62Q351-170 328-193t-28-57q-34-5-56.5-28.5T216-335q-37-5-61-30t-24-60q0-17 6.72-34.05Q144.45-476.1 157-489l224-224 110 110q8 8 17.33 12.5 9.34 4.5 18.67 4.5 13 0 24.5-11.5t11.5-24.65q0-5.85-3.5-13.35T548-651L405-794q-13-13-30-19.5t-34-6.5q-16.67 0-33.33 6.5-16.67 6.5-29.61 19.36L126-642q-14 14-19.5 29.5t-6.5 35q-1 19.5 7.5 38T128-506l-43 43q-20-22-32.5-53T40-579q0-30 11.5-57.5T84-685l151-151q22-22 49.79-32.5 27.8-10.5 57-10.5 29.21 0 56.71 10.5T448-836l18 18 18-18q22-22 49.79-32.5 27.8-10.5 57-10.5 29.21 0 56.71 10.5T697-836l179 179q22 22 33 50.03 11 28.04 11 57 0 28.97-11 56.47T876-444L539-107q-13 13-29.53 20t-34.41 7ZM377-626Z" fill="currentColor" /></svg>
                <div>
                  <h3>learn by doing</h3>
                  <p>every workshop and hackathon ends with functional hardware or code you actually built.</p>
                </div>
              </div>
              <div>
                <svg width="24" height="24" viewBox="0 -960 960 960" fill="none" xmlns="http://www.w3.org/2000/svg" className="material-symbols" style={{ width: "30px", height: "30px", color: "var(--orange)" }}><path d="M40-160v-160q0-29 20.5-49.5T110-390h141q17 0 32.5 8.5T310-358q29 42 74 65t96 23q51 0 96-23t75-65q11-15 26-23.5t32-8.5h141q29 0 49.5 20.5T920-320v160H660v-119q-36 33-82.5 51T480-210q-51 0-97-18t-83-51v119H40Zm440-170q-35 0-67.5-16.5T360-392q-16-23-38.5-37T273-448q29-30 91-46t116-16q54 0 116.5 16t91.5 46q-26 5-48.5 19T601-392q-20 29-52.5 45.5T480-330ZM160-460q-45 0-77.5-32.5T50-570q0-46 32.5-78t77.5-32q46 0 78 32t32 78q0 45-32 77.5T160-460Zm640 0q-45 0-77.5-32.5T690-570q0-46 32.5-78t77.5-32q46 0 78 32t32 78q0 45-32 77.5T800-460ZM480-580q-45 0-77.5-32.5T370-690q0-46 32.5-78t77.5-32q46 0 78 32t32 78q0 45-32 77.5T480-580Z" fill="currentColor" /></svg>
                <div>
                  <h3>beginner friendly</h3>
                  <p>supportive seniors and project leads who guide you from basic breadboards to advanced robotics.</p>
                </div>
              </div>
              <div>
                <svg width="24" height="24" viewBox="0 -960 960 960" fill="none" xmlns="http://www.w3.org/2000/svg" className="material-symbols" style={{ width: "30px", height: "30px", color: "var(--orange)" }}><path d="M324-111.5Q251-143 197-197t-85.5-127Q80-397 80-480t31.5-156Q143-709 197-763t127-85.5Q397-880 480-880t156 31.5Q709-817 763-763t85.5 127Q880-563 880-480t-31.5 156Q817-251 763-197t-127 85.5Q563-80 480-80t-156-31.5ZM437-141v-82q-35 0-59-26t-24-61v-44L149-559q-5 20-7 39.5t-2 39.5q0 130 84.5 227T437-141Zm294-108q44-48 66.5-107.5T820-480q0-106-58-192.5T607-799v18q0 35-24 61t-59 26h-87v87q0 17-13.5 28T393-568h-83v88h258q17 0 28 13t11 30v127h43q29 0 51 17t30 44Z" fill="currentColor" /></svg>
                <div>
                  <h3>multidisciplinary</h3>
                  <p>collaborating across mechanical, electrical, AI, embedded systems, and cloud computing.</p>
                </div>
              </div>
            </div>
            </Reveal>
          </div>
        </section>

        {/* ============================== TAGLINE REVEAL ============================== */}
        <section className="tagline-section" aria-label="What you'll build">
          <TaglineReveal lines={[
            "From a blank breadboard",
            "to an autonomous rover,",
            "in one semester.",
          ]} />
        </section>

        {/* =========================================================================
            OUR PILLARS SECTION (REPLACED WITH EXACT UI FROM REFERENCE IMAGE 1)
            ========================================================================= */}
        <section className="arc-pillars-full-section" id="departments">
          {/* Ambient Glowing Orbs & Tech Grid for Pronounced Glassmorphism Refraction */}
          <div className="arc-glass-backdrop" aria-hidden="true">
            <div className="arc-glass-grid" />
            <div className="arc-orb arc-orb-1" />
            <div className="arc-orb arc-orb-2" />
            <div className="arc-orb arc-orb-3" />
            <div className="arc-orb arc-orb-4" />
          </div>

          {/* Decorative Floating Peach & Orange Pixels Layer */}
          <div className="arc-pixels-layer" aria-hidden="true">
            <span className="arc-pixel arc-px-top-1" />
            <span className="arc-pixel arc-px-top-2" />
            <span className="arc-pixel arc-px-top-3" />
            <span className="arc-pixel arc-px-tr-1" />
            <span className="arc-pixel arc-px-tr-2" />
            <span className="arc-pixel arc-px-tr-3" />
            <span className="arc-pixel arc-px-c1-1" />
            <span className="arc-pixel arc-px-c1-2" />
            <span className="arc-pixel arc-px-c1-3" />
            <span className="arc-pixel arc-px-c2-1" />
            <span className="arc-pixel arc-px-c2-2" />
            <span className="arc-pixel arc-px-c2-3" />
            <span className="arc-pixel arc-px-c3-1" />
            <span className="arc-pixel arc-px-c3-2" />
            <span className="arc-pixel arc-px-c3-3" />
          </div>

          <div className="arc-container" style={{ padding: "0 24px" }}>
            {/* Pillars Section Header matching Image 1 */}
            <div className="arc-title-section">
              <div className="arc-section-pill">OUR PILLARS</div>
              <h2 className="arc-title-bold">
                <span className="arc-title-black">EXPLORE</span>
                <span className="arc-title-orange">OUR PILLARS</span>
              </h2>
              <p className="arc-subtitle">
                Three domains. Infinite possibilities.
                <br />
                Click on a pillar to explore.
              </p>
            </div>

            {/* The Three ARC Cards */}
            <div className="arc-pillars-stack">
              {/* CARD 01: AIOT (Letter A) */}
              <Reveal>
              <article className="arc-card" onClick={() => setActiveModal(PILLARS_DATA[0])} role="button" tabIndex={0}>
                <div className="arc-card-left">
                  <div className="arc-card-num">
                    <span>01</span>
                    <span>/ /</span>
                  </div>
                  <h3 className="arc-card-title">
                    <span className="orange-letter">A</span>IOT
                  </h3>
                  <p className="arc-card-desc">
                    Connecting the physical and digital worlds. Explore IoT, AI and intelligent systems that make life smarter.
                  </p>
                  <button
                    type="button"
                    className="arc-card-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveModal(PILLARS_DATA[0]);
                    }}
                  >
                    Explore &nbsp;
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>

                <div className="arc-card-graphic">
                  <svg className="arc-graphic-svg" viewBox="0 0 320 250" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <linearGradient id="aDarkGrad" x1="50" y1="30" x2="260" y2="230" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#1E2028" />
                        <stop offset="50%" stopColor="#121318" />
                        <stop offset="100%" stopColor="#0A0B0E" />
                      </linearGradient>
                      <linearGradient id="aFacetLight" x1="160" y1="20" x2="240" y2="180" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FF5500" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#B32400" stopOpacity="0.95" />
                      </linearGradient>
                      <filter id="aGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#FF4500" floodOpacity="0.25" />
                      </filter>
                    </defs>

                    <g filter="url(#aGlow)">
                      <path d="M 160 30 L 110 215 L 75 215 L 140 30 Z" fill="url(#aDarkGrad)" stroke="#2D313E" strokeWidth="1.5" />
                      <path d="M 160 30 L 225 30 L 265 215 L 210 215 L 188 150 L 132 150 L 160 30 Z" fill="url(#aFacetLight)" stroke="#FF7A42" strokeWidth="1.5" />
                      <path d="M 160 30 L 126 150 L 194 150 Z" fill="#15171F" />
                      <polygon points="160,82 144,142 176,142" fill="#FFFFFF" />
                    </g>

                    <g stroke="#FF4500" strokeWidth="2.5" strokeLinecap="round" fill="none">
                      <path d="M 148 20 A 16 16 0 0 1 172 20" />
                      <path d="M 142 13 A 24 24 0 0 1 178 13" opacity="0.85" />
                      <path d="M 136 6 A 32 32 0 0 1 184 6" opacity="0.65" />
                    </g>

                    <g stroke="#FF5500" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">
                      <path d="M 125 100 L 98 128 L 98 160 L 85 174" />
                      <circle cx="85" cy="174" r="3" fill="#FF5500" />
                      <path d="M 115 130 L 92 154 L 92 185" />
                      <circle cx="92" cy="185" r="3" fill="#FF7733" />
                      <path d="M 134 165 L 115 184 L 115 208" />
                      <circle cx="115" cy="208" r="3" fill="#FFAA80" />
                      <circle cx="98" cy="128" r="2.5" fill="#FFFFFF" stroke="#FF4500" strokeWidth="1.5" />
                      <circle cx="125" cy="100" r="2.5" fill="#FFFFFF" stroke="#FF4500" strokeWidth="1.5" />
                    </g>

                    <g stroke="#FFE5DC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">
                      <path d="M 195 160 L 216 140 L 236 140 L 246 165" />
                      <circle cx="246" cy="165" r="3" fill="#FFFFFF" />
                      <path d="M 188 178 L 205 195 L 230 195" />
                      <circle cx="230" cy="195" r="3" fill="#FFFFFF" />
                    </g>

                    <g>
                      <g stroke="#FF9966" strokeWidth="2" strokeLinecap="round">
                        <line x1="135" y1="162" x2="140" y2="162" />
                        <line x1="135" y1="168" x2="140" y2="168" />
                        <line x1="135" y1="174" x2="140" y2="174" />
                        <line x1="180" y1="162" x2="185" y2="162" />
                        <line x1="180" y1="168" x2="185" y2="168" />
                        <line x1="180" y1="174" x2="185" y2="174" />
                        <line x1="154" y1="151" x2="154" y2="156" />
                        <line x1="160" y1="151" x2="160" y2="156" />
                        <line x1="166" y1="151" x2="166" y2="156" />
                        <line x1="154" y1="180" x2="154" y2="185" />
                        <line x1="160" y1="180" x2="160" y2="185" />
                        <line x1="166" y1="180" x2="166" y2="185" />
                      </g>
                      <rect x="140" y="156" width="40" height="24" rx="3" fill="#0A0B0E" stroke="#FF5500" strokeWidth="1.8" />
                      <text x="160" y="173" textAnchor="middle" fill="#FFFFFF" fontFamily="var(--font-bricolage), sans-serif" fontSize="13" fontWeight="900" letterSpacing="1">AI</text>
                    </g>

                    <rect x="256" y="70" width="16" height="16" fill="#FFDEC8" rx="1" />
                    <rect x="272" y="56" width="12" height="12" fill="#FFCBB5" rx="1" />
                    <rect x="260" y="180" width="18" height="18" fill="#FFAF99" rx="1" />
                  </svg>
                </div>

                <div className="arc-card-right">
                  <div className="arc-card-keywords">
                    <span>SENSORS</span>
                    <span>INTELLIGENCE</span>
                    <span>CONNECTED</span>
                    <span>REAL WORLD</span>
                    <div className="arc-card-dash" />
                  </div>
                </div>
              </article>

              </Reveal>
              {/* CARD 02: ROBOTICS (Letter R) */}
              <Reveal delay={0.1}>
              <article className="arc-card" onClick={() => setActiveModal(PILLARS_DATA[1])} role="button" tabIndex={0}>
                <div className="arc-card-left">
                  <div className="arc-card-num">
                    <span>02</span>
                    <span>/ /</span>
                  </div>
                  <h3 className="arc-card-title">
                    <span className="orange-letter">R</span>OBOTICS
                  </h3>
                  <p className="arc-card-desc">
                    Designing, building and deploying robots for real-world impact. From autonomous systems to human-robot collaboration.
                  </p>
                  <button
                    type="button"
                    className="arc-card-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveModal(PILLARS_DATA[1]);
                    }}
                  >
                    Explore &nbsp;
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>

                <div className="arc-card-graphic">
                  <svg className="arc-graphic-svg" viewBox="0 0 320 250" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <linearGradient id="rMetalGrad" x1="60" y1="40" x2="160" y2="220" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FFFFFF" />
                        <stop offset="40%" stopColor="#D9DCE3" />
                        <stop offset="100%" stopColor="#9CA3AF" />
                      </linearGradient>
                      <linearGradient id="rDarkChassis" x1="120" y1="40" x2="240" y2="220" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#1E2028" />
                        <stop offset="100%" stopColor="#0B0C10" />
                      </linearGradient>
                      <linearGradient id="rClawOrange" x1="220" y1="120" x2="280" y2="180" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FF6B35" />
                        <stop offset="100%" stopColor="#E63900" />
                      </linearGradient>
                      <filter id="rGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#FF4500" floodOpacity="0.22" />
                      </filter>
                    </defs>

                    <g filter="url(#rGlow)">
                      <rect x="70" y="196" width="60" height="18" rx="4" fill="#1C1D24" stroke="#374151" strokeWidth="1.5" />
                      <rect x="78" y="190" width="44" height="6" rx="2" fill="#FF5500" />
                      <circle cx="100" cy="168" r="22" fill="#E5E7EB" stroke="#111827" strokeWidth="4" />
                      <circle cx="100" cy="168" r="14" fill="#1F2937" />
                      <circle cx="100" cy="168" r="6" fill="#FF5500" />

                      <path d="M 86 160 L 86 92 L 114 92 L 114 160 Z" fill="url(#rMetalGrad)" stroke="#111827" strokeWidth="3.5" />
                      <line x1="100" y1="100" x2="100" y2="150" stroke="#4B5563" strokeWidth="4" strokeLinecap="round" />

                      <circle cx="100" cy="80" r="20" fill="#E5E7EB" stroke="#111827" strokeWidth="4" />
                      <circle cx="100" cy="80" r="12" fill="#1F2937" />
                      <circle cx="100" cy="80" r="5" fill="#FF5500" />

                      <path d="M 104 64 C 130 50 180 48 206 74 C 230 98 226 128 190 144 L 140 144" fill="none" stroke="#111827" strokeWidth="28" strokeLinecap="round" />
                      <path d="M 104 64 C 130 50 180 48 206 74 C 230 98 226 128 190 144 L 140 144" fill="none" stroke="url(#rMetalGrad)" strokeWidth="20" strokeLinecap="round" />
                      <circle cx="188" cy="100" r="15" fill="#111827" />
                      <circle cx="188" cy="100" r="8" fill="#FF4500" />

                      <circle cx="140" cy="144" r="16" fill="#E5E7EB" stroke="#111827" strokeWidth="3" />
                      <circle cx="140" cy="144" r="9" fill="#FF5500" />

                      <path d="M 145 148 L 205 210" stroke="#111827" strokeWidth="32" strokeLinecap="round" />
                      <path d="M 145 148 L 205 210" stroke="url(#rDarkChassis)" strokeWidth="24" strokeLinecap="round" />
                      <line x1="154" y1="160" x2="198" y2="204" stroke="#FF4500" strokeWidth="4" strokeLinecap="round" />

                      <circle cx="218" cy="138" r="12" fill="#111827" />
                      <circle cx="218" cy="138" r="6" fill="#FF5500" />

                      <path d="M 218 138 L 236 148 L 230 162 Z" fill="#111827" />
                      <path d="M 234 144 L 254 138 L 260 148 L 244 154 Z" fill="url(#rClawOrange)" stroke="#111827" strokeWidth="2" />
                      <polygon points="254,138 266,142 260,148" fill="#FFFFFF" />
                      <path d="M 230 160 L 250 178 L 242 186 L 222 168 Z" fill="url(#rClawOrange)" stroke="#111827" strokeWidth="2" />
                      <polygon points="250,178 258,188 242,186" fill="#FFFFFF" />
                    </g>

                    <rect x="250" y="196" width="18" height="18" fill="#FFDEC8" rx="1" />
                    <rect x="268" y="214" width="12" height="12" fill="#FFAF99" rx="1" />
                    <rect x="238" y="70" width="14" height="14" fill="#FFCBB5" rx="1" />
                  </svg>
                </div>

                <div className="arc-card-right">
                  <div className="arc-card-keywords">
                    <span>BUILD</span>
                    <span>AUTOMATE</span>
                    <span>INNOVATE</span>
                    <span>DEPLOY</span>
                    <div className="arc-card-dash" />
                  </div>
                </div>
              </article>

              </Reveal>
              {/* CARD 03: CLOUD (Letter C) */}
              <Reveal delay={0.2}>
              <article className="arc-card" onClick={() => setActiveModal(PILLARS_DATA[2])} role="button" tabIndex={0}>
                <div className="arc-card-left">
                  <div className="arc-card-num">
                    <span>03</span>
                    <span>/ /</span>
                  </div>
                  <h3 className="arc-card-title">
                    <span className="orange-letter">C</span>LOUD
                  </h3>
                  <p className="arc-card-desc">
                    Scalable infrastructure for innovation. Explore cloud computing, edge systems and tools that power the next generation of technology.
                  </p>
                  <button
                    type="button"
                    className="arc-card-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveModal(PILLARS_DATA[2]);
                    }}
                  >
                    Explore &nbsp;
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>

                <div className="arc-card-graphic">
                  <svg className="arc-graphic-svg" viewBox="0 0 320 250" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <linearGradient id="cArcGrad" x1="70" y1="30" x2="230" y2="230" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#1E2028" />
                        <stop offset="50%" stopColor="#111216" />
                        <stop offset="100%" stopColor="#08090C" />
                      </linearGradient>
                      <linearGradient id="cInnerOrange" x1="160" y1="30" x2="240" y2="210" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FF6B35" />
                        <stop offset="100%" stopColor="#D93400" />
                      </linearGradient>
                      <linearGradient id="cloudGrad" x1="120" y1="100" x2="220" y2="170" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FFFFFF" />
                        <stop offset="100%" stopColor="#F1F5F9" />
                      </linearGradient>
                      <filter id="cloudShadow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#000000" floodOpacity="0.12" />
                      </filter>
                      <filter id="cGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="8" stdDeviation="14" floodColor="#FF4500" floodOpacity="0.22" />
                      </filter>
                    </defs>

                    <g filter="url(#cGlow)">
                      <path d="M 230 68 C 205 40 160 32 120 48 C 75 66 48 115 54 165 C 60 210 105 240 155 238 C 195 236 230 214 245 186" fill="none" stroke="url(#cArcGrad)" strokeWidth="32" strokeLinecap="round" />
                      <path d="M 218 80 C 196 58 158 52 126 66 C 90 80 68 120 74 160 C 80 196 116 220 156 218 C 188 216 216 198 230 176" fill="none" stroke="url(#cInnerOrange)" strokeWidth="8" strokeLinecap="round" />
                      <circle cx="230" cy="68" r="7" fill="#FF5500" stroke="#FFFFFF" strokeWidth="2" />
                      <circle cx="245" cy="186" r="7" fill="#FF5500" stroke="#FFFFFF" strokeWidth="2" />
                    </g>

                    <g stroke="#FF4500" strokeWidth="2.5" strokeLinecap="round" fill="none">
                      <line x1="145" y1="165" x2="145" y2="200" />
                      <circle cx="145" cy="202" r="3.5" fill="#FF5500" />
                      <line x1="172" y1="165" x2="172" y2="218" stroke="#111827" strokeWidth="3" />
                      <line x1="172" y1="165" x2="172" y2="218" stroke="#FF5500" strokeWidth="2" />
                      <circle cx="172" cy="221" r="5" fill="#FFFFFF" stroke="#111827" strokeWidth="2.5" />
                      <circle cx="172" cy="221" r="2" fill="#FF5500" />
                      <line x1="200" y1="165" x2="200" y2="194" />
                      <circle cx="200" cy="196" r="3.5" fill="#FF5500" />
                    </g>

                    <g filter="url(#cloudShadow)">
                      <path
                        d="M 125 158 C 114 158 106 150 106 139 C 106 129 114 121 124 121 C 126 109 137 100 150 100 C 155 100 160 102 164 105 C 170 94 182 88 195 88 C 213 88 228 102 229 120 C 238 122 245 130 245 139 C 245 150 236 158 225 158 Z"
                        fill="url(#cloudGrad)"
                        stroke="#FF4500"
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                      />
                      <path d="M 130 150 C 130 130 148 112 170 112 C 185 112 198 120 205 132" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.8" />
                    </g>

                    <rect x="250" y="196" width="18" height="18" fill="#FFD8CB" rx="1" />
                    <rect x="270" y="214" width="12" height="12" fill="#FFAF99" rx="1" />
                    <rect x="240" y="52" width="14" height="14" fill="#FFDEC8" rx="1" />
                  </svg>
                </div>

                <div className="arc-card-right">
                  <div className="arc-card-keywords">
                    <span>SCALE</span>
                    <span>DEPLOY</span>
                    <span>COLLABORATE</span>
                    <span>ANYWHERE</span>
                    <div className="arc-card-dash" />
                  </div>
                </div>
              </article>
              </Reveal>
            </div>

            {/* Tagline Row: "Different Domains. One Vision." + "IDEAS / ROBOTS / PEOPLE / IMPACT" */}
            <div className="arc-tagline-row" aria-label="ARC Vision" style={{ marginTop: "32px", padding: "0 10px" }}>
              <div className="arc-cursive-tagline">
                <span className="arc-cursive-text"><ShinyText>Different Domains. One Vision.</ShinyText></span>
                <svg className="arc-cursive-swoosh" viewBox="0 0 180 18" fill="none">
                  <path d="M 5 6 C 50 14, 130 16, 175 4" stroke="#FF4500" strokeWidth="3.5" strokeLinecap="round" />
                </svg>
              </div>

              <div className="arc-tagline-keywords">
                <div className="arc-tagline-bar" />
                <div className="arc-tagline-words">
                  <span>IDEAS</span>
                  <span>ROBOTS</span>
                  <span>PEOPLE</span>
                  <span>IMPACT</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================== HOW IT WORKS ============================== */}
        <section className="how-section" aria-label="How it works">
          <div className="how-steps">
            <div className="how-step">
              <p className="how-step-num">Apply</p>
              <h3>Submit your application</h3>
              <p>Fill out the form, pick your domain, and tell us what you want to build.</p>
            </div>
            <div className="how-step">
              <p className="how-step-num">Get placed</p>
              <h3>Find your team</h3>
              <p>Get assigned to a pillar and meet your project leads.</p>
            </div>
            <div className="how-step">
              <p className="how-step-num">Build &amp; ship</p>
              <h3>Design, prototype, and launch</h3>
              <p>Work with your team to ship real autonomous systems.</p>
            </div>
          </div>
        </section>

        {/* ============================== PROJECTS SHOWCASE ============================== */}
        <section className="content-section" id="projects">
          <Reveal>
            <p className="section-label">{"// PROJECTS"}</p>
            <h2><BlurText>built by the pillars.</BlurText></h2>
            <p className="body-copy intro-copy">
              Flagship builds from each of our three domains — the systems our members design, prototype and deploy.
            </p>
          </Reveal>
          <div className="projects-grid">
            {PILLARS_DATA.flatMap((pillar) =>
              pillar.projects.map((proj) => ({ ...proj, pillarId: pillar.id, pillarTitle: pillar.title }))
            ).map((proj, i) => (
              <Reveal key={proj.title} delay={(i % 3) * 0.08}>
                <TiltedCard maxTilt={5}>
                  <article className="project-card">
                    <p className="group-title">{proj.pillarId.toUpperCase()}</p>
                    <h3>{proj.title}</h3>
                    <p>{proj.desc}</p>
                    <span className="project-card-tag">{proj.pillarTitle}</span>
                  </article>
                </TiltedCard>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ============================== TEAM SECTION ============================== */}
        <section className="content-section team" id="team">
          <Reveal>
          <p className="section-label section-label-yellow">{"// THE PEOPLE"}</p>
          <h2><BlurText>the crew behind it all.</BlurText></h2>
          <p className="body-copy intro-copy">From the project heads to domain mentors, the innovators who keep the robots moving.</p>
          </Reveal>
          <Reveal delay={0.12}>
          <div className="team-group team-group-top">
            <div className="team-top-grid">
              <div className="team-column team-column-advisors">
                <h3 className="group-title">BOARD MEMBERS</h3>
                <div className="team-advisors-grid">
                  {boardMembers.map((member, index) => (
                    <PersonCard key={member.id} member={member} index={index} />
                  ))}
                </div>
              </div>
              <div className="team-divider" aria-hidden="true"></div>
              <div className="team-column team-column-organiser">
                <h3 className="group-title">HEADS</h3>
                <div className="team-heads-grid">
                  {heads.map((member, index) => (
                    <PersonCard key={member.id} member={member} index={index} />
                  ))}
                </div>
              </div>
            </div>
          </div>
          </Reveal>
        </section>

        {/* ============================== UPCOMING EVENTS ============================== */}
        <section className="content-section events" id="events">
          <div className="events-heading">
            <div>
              <p className="section-label section-label-yellow">{"// WHAT'S ON"}</p>
              <h2><BlurText>upcoming events.</BlurText></h2>
            </div>
            <a href="#join">Get Notified <span>→</span></a>
          </div>
          {events.length > 0 && (
            <Reveal>
              <SpotlightCard className="featured-event">
                <div>
                  <span className="event-card-cat">Featured · {events[0].category}</span>
                  <h3>{events[0].title}</h3>
                  <p>{events[0].description}</p>
                  <div className="featured-event-meta">
                    <span>{events[0].location}</span>
                    <span>{events[0].time}</span>
                    <span>{events[0].month} {events[0].day}</span>
                  </div>
                  <Link href={`/events/${events[0].slug}`} className="event-card-cta" style={{ marginTop: 18 }}>
                    View event &amp; register
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                  </Link>
                </div>
                <div className="event-card-date" aria-hidden="true">
                  <small>{events[0].month}</small>
                  <strong>{events[0].day}</strong>
                </div>
              </SpotlightCard>
            </Reveal>
          )}
          <div className="event-cards-grid">
            {events.slice(1).map((event, i) => (
              <Reveal key={event.slug} delay={(i % 3) * 0.08}>
                <SpotlightCard className="event-card">
                  <div className="event-card-top">
                    <div className="event-card-date">
                      <small>{event.month}</small>
                      <strong>{event.day}</strong>
                    </div>
                    <span className="event-card-cat">{event.category}</span>
                  </div>
                  <h3>{event.title}</h3>
                  <p>{event.description}</p>
                  <div className="event-card-meta">
                    <span>{event.location}</span>
                    <span>{event.time}</span>
                  </div>
                  <Link href={`/events/${event.slug}`} className="event-card-cta">
                    Event details
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                  </Link>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ============================== LOOKING BACK ============================== */}
        <section className="content-section looking-back">
          <div className="look-copy">
            <p className="section-label section-label-green">{"// LOOKING BACK"}</p>
            <h2>Innovating together, one bot at a time.</h2>
            <p className="body-copy">
              Our flagship club showcases have brought together 500+ builders, custom PCB fabricators, mechanical fabrications, and autonomous rover teams solving real-world engineering problems.
            </p>
            <div className="look-stats">
              <span><strong><CountUp to={500} suffix="+" /></strong><small>Students Trained</small></span>
              <span><strong><CountUp to={20} suffix="+" /></strong><small>Working Prototypes</small></span>
              <span><strong><CountUp to={8} /></strong><small>Competition Wins</small></span>
            </div>
          </div>
          <Reveal delay={0.15}>
          <TiltedCard maxTilt={4}>
          <div className="photo-placeholder">
            <span className="photo-mark" aria-hidden="true">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "#aaa" }}>
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="m21 15-5-5L5 21" />
              </svg>
            </span>
            <p className="photo-caption">ATOM Robotics Expo &amp; Showcase</p>
          </div>
          </TiltedCard>
          </Reveal>
        </section>

        {/* ============================== BLOG SECTION ============================== */}
        <section className="content-section blog" id="blog">
          <div className="events-heading">
            <div>
              <p className="section-label section-label-red">{"// FROM THE BLOG"}</p>
              <h2><BlurText>latest from the blog.</BlurText></h2>
            </div>
            <a href="#blog">All Posts <span>&#8594;</span></a>
          </div>
          <div className="blog-grid">
            {blogs.map((post, i) => (
              <Reveal key={post.id} delay={(i % 3) * 0.08}>
                <SpotlightCard className="blog-card">
                  <div className="blog-card-meta">
                    <span className="blog-card-tag">{post.tag}</span>
                    <span className="blog-card-date">{post.date}</span>
                  </div>
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                  <span className="blog-card-more">
                    Read More &nbsp;
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </span>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ============================== FAQ SECTION ============================== */}
        <section className="faq-section" aria-label="Frequently asked questions">
          <div className="faq-list">
            <div className="faq-item">
              <p className="faq-question">Do I need prior experience with robotics or programming?</p>
              <p className="faq-answer">No experience needed. We welcome beginners and pair you with seniors who guide you from the basics.</p>
            </div>
            <div className="faq-item">
              <p className="faq-question">What time commitment is expected each week?</p>
              <p className="faq-answer">That's up to you — join weekly workshops, join a project team with a few hours a week, or just show up for events.</p>
            </div>
            <div className="faq-item">
              <p className="faq-question">What do members actually build?</p>
              <p className="faq-answer">Past projects include autonomous mobile rovers, 6-axis robotic arms, IoT environmental sensors, and WebSocket fleet telemetry hubs.</p>
            </div>
            <div className="faq-item">
              <p className="faq-question">Can I switch domains after joining?</p>
              <p className="faq-answer">Yes — many members start in one pillar and move to another as their interests evolve.</p>
            </div>
            <div className="faq-item">
              <p className="faq-question">Are there any fees or costs to join?</p>
              <p className="faq-answer">No fees. We provide the core tools and hardware; you bring your curiosity.</p>
            </div>
            <div className="faq-item">
              <p className="faq-question">How do I sign up?</p>
              <p className="faq-answer">Visit our Join page, fill out the form, pick your top domain, and we'll reach out with next steps.</p>
            </div>
          </div>
        </section>

        {/* ============================== JOIN SECTION ============================== */}
        <section className="join-section" id="join">
          <Aurora variant="light" />
          <div className="join-dots"><i></i><i></i><i></i><i></i></div>
          <Reveal>
          <h2><BlurText>ready to build with us?</BlurText></h2>
          <p>Open to every VIT Chennai student. Fill the form, pick a domain, start building.</p>
          <div className="join-actions">
            <Magnet>
              <a className="button button-primary" href="/join">Start building →</a>
            </Magnet>
          </div>
          </Reveal>
        </section>

        {/* ============================== SITE FOOTER ============================== */}
        <footer className="arc-footer-dark">
          <div className="arc-footer-grid-bg" aria-hidden="true" />
          <span className="arc-footer-pixel arc-ft-px1" aria-hidden="true" />
          <span className="arc-footer-pixel arc-ft-px2" aria-hidden="true" />
          <span className="arc-footer-pixel arc-ft-px3" aria-hidden="true" />

          <div className="arc-footer-inner">
            <div className="arc-footer-left">
              <span className="arc-brand-name">ATOM</span>
              <span className="arc-brand-club">ROBOTICS CLUB</span>
              <span className="arc-brand-motto">Learn. Build. Deploy. Impact.</span>
            </div>

            <div className="arc-footer-center">
              <span className="arc-footer-tech">
                TECHNOLOGY
                <br />
                FOR A BETTER
                <br />
                TOMORROW
              </span>
              <div className="arc-footer-dash" />
            </div>

            <div className="arc-footer-right">
              <span className="arc-footer-limits">Build Beyond Limits.</span>
              <nav className="arc-footer-routes" aria-label="Footer navigation">
                <a href="#about">About</a>
                <a href="#departments">Pillars</a>
                <a href="#team">Team</a>
                <a href="#events">Events</a>
                <a href="#blog">Blog</a>
                <a href="https://instagram.com/atomrobotics_vitc" target="_blank" rel="noopener noreferrer">Instagram</a>
              </nav>
            </div>
          </div>
        </footer>

        {/* ============================== MODAL ============================== */}
        <AnimatePresence>
        {activeModal && (
          <motion.div
            className="arc-modal-overlay"
            onClick={() => setActiveModal(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className="arc-modal-content"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.94, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
            >
              <button
                type="button"
                className="arc-modal-close"
                onClick={() => setActiveModal(null)}
                aria-label="Close modal"
              >
                ✕
              </button>

              <div className="arc-card-num" style={{ marginBottom: "8px" }}>
                <span>{activeModal.num}</span>
                <span>/ /</span>
              </div>

              <h2 className="arc-card-title" style={{ fontSize: "36px", marginBottom: "8px" }}>
                <span className="orange-letter">{activeModal.letter}</span>
                {activeModal.rest}
              </h2>
              <p style={{ color: "#64748B", fontSize: "15px", fontWeight: 600, margin: "0 0 16px" }}>
                {activeModal.title}
              </p>

              <p style={{ color: "#334155", fontSize: "15px", lineHeight: "1.6" }}>{activeModal.overview}</p>

              <h3 style={{ fontSize: "13px", letterSpacing: "1.5px", textTransform: "uppercase", color: "#FF4500", marginTop: "24px", marginBottom: "8px" }}>
                Core Technologies &amp; Tools
              </h3>
              <div className="arc-modal-badges">
                {activeModal.tools.map((tool) => (
                  <span key={tool} className="arc-modal-badge">
                    {tool}
                  </span>
                ))}
              </div>

              <h3 style={{ fontSize: "13px", letterSpacing: "1.5px", textTransform: "uppercase", color: "#FF4500", marginTop: "16px", marginBottom: "12px" }}>
                Flagship Projects
              </h3>
              <div className="arc-modal-grid">
                {activeModal.projects.map((proj) => (
                  <div key={proj.title} className="arc-modal-card">
                    <h4>{proj.title}</h4>
                    <p>{proj.desc}</p>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: "28px", display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="arc-card-btn"
                  style={{ background: "#FF4500", color: "#FFFFFF", borderColor: "#FF4500" }}
                  onClick={() => setActiveModal(null)}
                >
                  Close View &nbsp; →
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
        </AnimatePresence>
      </main>
    </ClickSpark>
  );
}
