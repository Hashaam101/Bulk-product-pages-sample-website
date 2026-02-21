"use client";

import React, { useEffect, useState } from 'react';
import { AnimatedCTAButton } from './CTA_header_btn';
import logo from "@/assets/Images/logo_long.png";
import Image from 'next/image';
import { AnimatedMenuButton } from './Menu_Header_btn';
import { usePathname, useRouter } from 'next/navigation';

function Header({ onClick = () => {} }: { onClick?: () => void }) {

  const router = useRouter();
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const admin = document.cookie.split(';').some((c) => c.trim().startsWith('admin_ui=1'));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (admin) setIsAdmin(true);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const attemptScroll = () => {
      const section = document.getElementById(sectionId);
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        console.warn(`Scroll target not found on home page: #${sectionId}`);
      }
    };

    if (pathname === '/') {
      attemptScroll();
    } else {
      // Call router.push and use a short timeout to attempt scroll after navigation.
      // Router.push may not return a promise in all runtimes, so avoid chaining .then()
      try {
        router.push('/');
      } catch (e) {
        // push may throw in some environments; log and continue
        console.warn('router.push failed:', e);
      }
      setTimeout(attemptScroll, 100);
      if (typeof onClick === 'function') {
        onClick();
      }
    }
  };


  return (
    <div className="p-[20px] w-full">

      <div className={`w-full grid grid-cols-2 md:grid-cols-3 items-center`}>
        {/* Left Section */}
        <div className="hidden md:flex justify-start">
          <AnimatedMenuButton
            menuItems={[
              { name: "Menu", onclick: () => { router.push('/menu'); } },
              { name: "Products", onclick: () => { router.push('/products'); } },
              { name: "Reviews", onclick: () => { scrollToSection('Reviews') } },
              { name: "Featuring", onclick: () => { scrollToSection('Featuring') } },
              { name: "FAQ's", onclick: () => { scrollToSection("FAQ's") } },
              { name: "Location", onclick: () => { scrollToSection('Location') } },
              ...(isAdmin ? [{ name: "⚙ Products Management", onclick: () => { router.push('/admin/products'); } }] : []),
            ]}
          />
        </div>

        {/* Center Section (Always Centered) */}
        <div className={`flex justify-start md:justify-center`}>
          <div
            className="relative text-white cursor-pointer"
            onClick={() => { router.push('/'); }}
          >
            <span
              className="absolute inset-0 rounded-full border-[0.5px]"
              style={{
                borderColor: "rgba(0,0,0,0.15)",
                pointerEvents: "none",
              }}
            />
            <Image
              src={logo}
              alt="Grill Shack Logo"
              width={140}
              height={140}
              className="object-cover border-[4px] border-black rounded-[2px]"
              priority
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex justify-end w-full">
          <AnimatedCTAButton
            buttonLeft={() => { router.push("tel:+1(843)-478-8609") }}
            buttonRight={() => { router.push('/menu'); }}
          />
        </div>
      </div>
    </div>
  )
}

export default Header



