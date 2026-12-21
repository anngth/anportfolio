import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";

export function ContactForm() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [transmitted, setTransmitted] = useState(false);
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTransmitted(true);
    setFormState({ name: "", email: "", message: "" });
    window.setTimeout(() => setTransmitted(false), 4000);
  };

  const inputClass = (field: string) => `
    w-full bg-transparent border px-4 py-3 font-mono text-sm
    transition-all duration-300 outline-none
    ${focusedField === field 
      ? "border-primary text-foreground box-glow-primary" 
      : "border-border text-muted-foreground hover:border-muted-foreground"
    }
  `;

  return (
    <motion.form
      ref={ref}
      onSubmit={handleSubmit}
      className="space-y-6"
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ duration: 0.6 }}
    >
      <div className="relative">
        <label className="block text-xs text-muted-foreground mb-2 font-mono">
          {">"} NAME
        </label>
        <input
          type="text"
          value={formState.name}
          onChange={(e) => setFormState({ ...formState, name: e.target.value })}
          onFocus={() => setFocusedField("name")}
          onBlur={() => setFocusedField(null)}
          className={inputClass("name")}
          placeholder="Enter identifier..."
          required
        />
      </div>

      <div className="relative">
        <label className="block text-xs text-muted-foreground mb-2 font-mono">
          {">"} EMAIL
        </label>
        <input
          type="email"
          value={formState.email}
          onChange={(e) => setFormState({ ...formState, email: e.target.value })}
          onFocus={() => setFocusedField("email")}
          onBlur={() => setFocusedField(null)}
          className={inputClass("email")}
          placeholder="Enter communication address..."
          required
        />
      </div>

      <div className="relative">
        <label className="block text-xs text-muted-foreground mb-2 font-mono">
          {">"} MESSAGE
        </label>
        <textarea
          value={formState.message}
          onChange={(e) => setFormState({ ...formState, message: e.target.value })}
          onFocus={() => setFocusedField("message")}
          onBlur={() => setFocusedField(null)}
          className={`${inputClass("message")} min-h-[150px] resize-none`}
          placeholder="Transmit your message..."
          required
        />
      </div>

      <motion.button
        type="submit"
        className="w-full py-4 border border-primary text-primary font-mono text-sm
          transition-all duration-300 hover:bg-primary hover:text-primary-foreground
          hover:box-glow-primary relative overflow-hidden group"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <span className="relative z-10">[ TRANSMIT ]</span>
        <motion.div
          className="absolute inset-0 bg-primary"
          initial={{ x: "-100%" }}
          whileHover={{ x: 0 }}
          transition={{ duration: 0.3 }}
        />
      </motion.button>

      {transmitted && (
        <p
          role="status"
          className="text-xs font-mono text-accent border border-accent/40 bg-accent/5 px-4 py-3"
        >
          {"// Message transmitted — Connection established. Response incoming..."}
        </p>
      )}
    </motion.form>
  );
}
