import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import './ContactFaq.css'

export function ContactFaq() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null)

  const faqs = [
    {
      q: 'How can I submit a research paper to Nihit?',
      a: 'Send an email to our official address with your paper DOI, institutional affiliation, and a link or PDF attachment of the full text. Our curatorial team reviews submissions within 5 business days.'
    },
    {
      q: 'Are there any reading fees, APCs, or paywalls?',
      a: 'No. Nihit is 100% free and open-access with zero paywalls, article processing charges (APCs), or subscription requirements.'
    },
    {
      q: 'How does licensing work for papers and the platform?',
      a: 'Individual research papers remain under their original author or source license, platform metadata is under CC BY 4.0, and the Nihit archive software is open-source under the MIT License.'
    },
    {
      q: 'How do I cite a paper from the Nihit library?',
      a: 'Every paper page includes built-in one-click APA and BibTeX citation tools along with verified DOI links and author affiliations.'
    },
  ]

  return (
    <section className="contact-faq-section">
      <div className="contact-faq-header">
        <span className="contact-faq-eyebrow">Common Inquiries</span>
        <h2 className="contact-faq-title">Frequently Asked Questions</h2>
        <p className="contact-faq-desc">Answers to common questions about submitting, reading, and indexing papers.</p>
      </div>

      <div className="contact-faq-list">
        {faqs.map((faq, index) => {
          const isOpen = activeFaq === index
          return (
            <div key={index} className={`contact-faq-item ${isOpen ? 'open' : ''}`}>
              <button
                type="button"
                className="contact-faq-question"
                onClick={() => setActiveFaq(isOpen ? null : index)}
              >
                <span>{faq.q}</span>
                <ChevronDown size={18} className={`contact-faq-chevron ${isOpen ? 'rotate' : ''}`} />
              </button>
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="contact-faq-answer"
                  >
                    <p>{faq.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default ContactFaq

