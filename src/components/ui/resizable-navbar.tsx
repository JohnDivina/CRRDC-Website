"use client";

import { cn } from "@/lib/utils";
import { IconMenu2, IconX } from "@tabler/icons-react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from "motion/react";
import React, { createContext, useContext, useEffect, useState } from "react";
import Image from "next/image";

interface NavbarContextType {
  visible: boolean;
}

const NavbarContext = createContext<NavbarContextType>({
  visible: false,
});

export const useNavbar = () => useContext(NavbarContext);

interface NavbarProps {
  children: React.ReactNode;
  className?: string;
}

interface NavBodyProps {
  children: React.ReactNode;
  className?: string;
  visible?: boolean;
}

interface NavItemsProps {
  items: {
    name: string;
    link: string;
  }[];
  activeLink?: string;
  className?: string;
  onItemClick?: () => void;
}

interface MobileNavProps {
  children: React.ReactNode;
  className?: string;
  visible?: boolean;
}

interface MobileNavHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface MobileNavMenuProps {
  children: React.ReactNode;
  className?: string;
  isOpen: boolean;
  onClose: () => void;
}

export const Navbar = ({ children, className }: NavbarProps) => {
  const [visible, setVisible] = useState<boolean>(false);
  const { scrollY } = useScroll();

  // Motion scroll tracker
  useMotionValueEvent(scrollY, "change", (latest) => {
    setVisible(latest > 25);
  });

  // Native window scroll listener for instantaneous initial check and fallback
  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 25);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <NavbarContext.Provider value={{ visible }}>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 w-full pointer-events-none",
          className,
        )}
      >
        <div className="w-full pointer-events-auto">
          {React.Children.map(children, (child) =>
            React.isValidElement(child)
              ? React.cloneElement(
                  child as React.ReactElement<{ visible?: boolean }>,
                  { visible },
                )
              : child,
          )}
        </div>
      </header>
    </NavbarContext.Provider>
  );
};

export const NavBody = ({
  children,
  className,
  visible: propVisible,
}: NavBodyProps) => {
  const { visible: contextVisible } = useNavbar();
  const visible = propVisible !== undefined ? propVisible : contextVisible;

  return (
    <div
      style={{
        transition:
          "width 0.45s cubic-bezier(0.16, 1, 0.3, 1), transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), border-radius 0.35s ease, background-color 0.3s ease, box-shadow 0.35s ease, padding 0.35s ease, border-color 0.3s ease",
      }}
      className={cn(
        "relative z-[60] mx-auto hidden flex-row items-center justify-between backdrop-blur-md lg:flex",
        visible
          ? "w-[1000px] max-w-[94vw] translate-y-3 rounded-full border border-neutral-200/80 bg-white/90 px-6 py-2.5 shadow-lg shadow-black/[0.04]"
          : "w-full max-w-full translate-y-0 rounded-none border-b border-neutral-200/80 bg-white/95 px-8 py-3.5 shadow-none",
        className,
      )}
    >
      {children}
    </div>
  );
};

export const NavItems = ({
  items,
  activeLink,
  className,
  onItemClick,
}: NavItemsProps) => {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div
      onMouseLeave={() => setHovered(null)}
      className={cn(
        "relative hidden flex-1 flex-row items-center justify-center space-x-1 text-xs font-medium text-neutral-600 lg:flex",
        className,
      )}
    >
      {items.map((item, idx) => (
        <a
          onMouseEnter={() => setHovered(idx)}
          onClick={onItemClick}
          aria-current={activeLink === item.link ? "page" : undefined}
          className={cn(
            "relative whitespace-nowrap px-3 py-1.5 text-neutral-600 transition-colors hover:text-neutral-900",
            activeLink === item.link &&
              "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-px after:bg-neutral-900",
          )}
          key={`link-${idx}`}
          href={item.link}
        >
          {hovered === idx && (
            <motion.div
              layoutId="hovered-pill"
              className="absolute inset-0 h-full w-full rounded-full bg-neutral-100"
              transition={{ type: "spring", bounce: 0.15, duration: 0.35 }}
            />
          )}
          <span className="relative z-10">{item.name}</span>
        </a>
      ))}
    </div>
  );
};

export const MobileNav = ({
  children,
  className,
  visible: propVisible,
}: MobileNavProps) => {
  const { visible: contextVisible } = useNavbar();
  const visible = propVisible !== undefined ? propVisible : contextVisible;

  return (
    <div
      style={{
        transition:
          "width 0.45s cubic-bezier(0.16, 1, 0.3, 1), transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), border-radius 0.35s ease, background-color 0.3s ease, box-shadow 0.35s ease",
      }}
      className={cn(
        "relative z-50 mx-auto flex flex-col items-center justify-between backdrop-blur-md lg:hidden",
        visible
          ? "w-[92%] translate-y-2 rounded-2xl border border-neutral-200/80 bg-white/95 px-4 py-2.5 shadow-md"
          : "w-full translate-y-0 rounded-none border-b border-neutral-200/80 bg-white/95 px-4 py-3 shadow-none",
        className,
      )}
    >
      {children}
    </div>
  );
};

export const MobileNavHeader = ({
  children,
  className,
}: MobileNavHeaderProps) => {
  return (
    <div
      className={cn(
        "flex w-full flex-row items-center justify-between",
        className,
      )}
    >
      {children}
    </div>
  );
};

export const MobileNavMenu = ({
  children,
  className,
  isOpen,
  onClose,
}: MobileNavMenuProps) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 top-0 z-40 bg-black/15 backdrop-blur-[1px] lg:hidden"
          />
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className={cn(
              "absolute inset-x-0 top-full mt-2 z-50 flex w-full flex-col items-start justify-start gap-3 rounded-2xl border border-neutral-200/80 bg-white/95 p-6 shadow-xl backdrop-blur-md",
              className,
            )}
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export const MobileNavToggle = ({
  isOpen,
  onClick,
}: {
  isOpen: boolean;
  onClick: () => void;
}) => {
  return (
    <button
      onClick={onClick}
      aria-label="Toggle Menu"
      aria-expanded={isOpen}
      className="p-1.5 rounded-lg text-neutral-800 hover:bg-neutral-100 transition-colors"
    >
      {isOpen ? (
        <IconX className="w-5 h-5 text-neutral-900" />
      ) : (
        <IconMenu2 className="w-5 h-5 text-neutral-900" />
      )}
    </button>
  );
};

export const NavbarLogo = ({
  href = "/",
  children,
  className,
}: {
  href?: string;
  children?: React.ReactNode;
  className?: string;
}) => {
  return (
    <a
      href={href}
      className={cn(
        "relative z-20 flex items-center gap-2.5 text-sm font-semibold text-neutral-900 transition-opacity hover:opacity-90",
        className,
      )}
    >
      {children || (
        <>
          <div className="flex items-center gap-1.5">
            <Image
              src="/logos/clsu-logo.png"
              alt="CLSU Seal"
              width={28}
              height={28}
              priority
              className="h-7 w-7 object-contain"
            />
            <Image
              src="/logos/crrdc-logo.png"
              alt="CRRDC Logo"
              width={28}
              height={28}
              priority
              className="h-7 w-7 object-contain"
            />
          </div>
          <span className="font-bold tracking-tight text-neutral-900">
            CRRDC
            <span className="ml-1.5 hidden text-[11px] font-normal text-neutral-500 xl:inline">
              CLSU
            </span>
          </span>
        </>
      )}
    </a>
  );
};

export const NavbarButton = ({
  href,
  as: Tag = "a",
  children,
  className,
  variant = "primary",
  ...props
}: {
  href?: string;
  as?: React.ElementType;
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "dark" | "gradient";
} & (
  | React.ComponentPropsWithoutRef<"a">
  | React.ComponentPropsWithoutRef<"button">
)) => {
  const baseStyles =
    "px-4 py-1.5 rounded-full text-xs font-medium relative cursor-pointer active:scale-[0.98] transition-all duration-150 inline-flex items-center justify-center gap-1.5 text-center";

  const variantStyles = {
    primary:
      "bg-neutral-900 text-white hover:bg-neutral-800 shadow-sm",
    secondary:
      "bg-neutral-100 text-neutral-800 hover:bg-neutral-200/80 border border-neutral-200/70",
    dark:
      "bg-neutral-900 text-white hover:bg-neutral-800",
    gradient:
      "bg-[#008736] text-white hover:bg-[#00702d] shadow-sm",
  };

  return (
    <Tag
      href={href || undefined}
      className={cn(baseStyles, variantStyles[variant], className)}
      {...props}
    >
      {children}
    </Tag>
  );
};
