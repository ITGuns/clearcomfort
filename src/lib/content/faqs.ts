import type { Faq } from '../types'

/** Real Q&A from clearcomfortnc.com/faq, plus entries drawn from the site's service pages. */
export const FAQS: Faq[] = [
  {
    id: 'hvac-repair-time',
    category: 'HVAC',
    question: 'How do I know when it’s time to repair my HVAC system?',
    answer:
      'If you notice strange smells, weak airflow, unusual noises, or higher-than-usual utility bills, these are all signs that your HVAC system most likely needs repairs. Essentially, if your system isn’t heating or cooling your home properly, or if you notice anything out of the ordinary, it’s best to have it checked out just in case.',
  },
  {
    id: 'hvac-not-turning-on',
    category: 'HVAC',
    question: 'What should I do if my HVAC system isn’t turning on?',
    answer:
      'If your HVAC system won’t turn on, start by checking your thermostat settings, circuit breaker, and the air filter. A dirty or clogged filter can sometimes cause the system to shut down. If these steps don’t resolve the issue, it’s best to contact a professional technician to diagnose and repair the problem.',
  },
  {
    id: 'hvac-maintenance-schedule',
    category: 'HVAC',
    question: 'How often should I schedule maintenance for my HVAC system?',
    answer:
      'To keep your HVAC system running efficiently, it’s recommended to schedule maintenance at least once a year. Ideally, have your heating system checked in the fall and your cooling system serviced in the spring to catch any potential issues before peak usage periods.',
  },
  {
    id: 'six-c-plan',
    category: 'HVAC',
    question: 'What does the Clear Comfort “6-C” Maintenance Plan include?',
    answer:
      'The six “Cs” stand for: clean coils, check refrigerant charge, check all electrical connections (such as capacitors), clean blower wheel, clean burner, and condensate lines vacuumed. The plan keeps your heating or cooling system in the best condition possible, even when it’s not in use, so it’s ready whenever you need it.',
  },
  {
    id: 'plumbing-repair-signs',
    category: 'Plumbing',
    question: 'What are signs that I need plumbing repairs?',
    answer:
      'There are numerous signs to indicate that your plumbing system needs repairing. From leaking faucets to consistently clogged drains to overflowing toilets, even small issues need to be addressed and repaired immediately before they turn into larger concerns.',
  },
  {
    id: 'plumbing-appliances',
    category: 'Plumbing',
    question: 'What appliances do you perform plumbing repairs on?',
    answer: 'We repair dishwashers, garbage disposals, washing machines, and more.',
  },
  {
    id: 'frequent-clogs',
    category: 'Plumbing',
    question: 'What can cause frequent clogs in my home’s plumbing?',
    answer:
      'Frequent clogs are often caused by buildup in the pipes from grease, soap scum, hair, or other foreign objects. Tree root intrusion and outdated plumbing materials can also contribute to blockages. A professional plumber can help identify the nature of the issue and recommend lasting solutions.',
  },
  {
    id: 'water-heater-repair-or-replace',
    category: 'Water Heater',
    question: 'How do I know if my water heater needs to be repaired or fully replaced?',
    answer:
      'Deciding on when to repair your water heater vs. when to replace it depends on multiple factors. If your water heater is only a couple of years old and you’re experiencing small issues, then a repair is probably best. If your water heater is around 10–15 years old and you’re experiencing frequent problems, it’s most likely time to look into a replacement. Whenever you run into issues, it’s best to have an experienced professional take a look to determine your options for the best course of action.',
  },
  {
    id: 'water-heater-leaking',
    category: 'Water Heater',
    question: 'How can I tell if my water heater is leaking?',
    answer:
      'Even a small leak can lead to serious trouble like water damage, so it’s important to catch issues early. Signs of a water heater leak include water pooling around the base of the unit, rust-colored water, or a noticeable drop in hot water availability.',
  },
  {
    id: 'filtration-options',
    category: 'Water Filtration',
    question: 'What water filtration options do you offer?',
    answer:
      'We offer a range of water filtration systems to meet your needs, including whole-house water filtration systems, under-sink water filters, reverse osmosis systems, and UV water purifiers — a must for well water. Our team will work with you to assess your needs and recommend the best filtration system for your home or business.',
  },
  {
    id: 'crawl-space-encapsulation',
    category: 'Crawl Space',
    question: 'What is crawl space encapsulation?',
    answer:
      'Crawl space encapsulation seals off your home’s crawl space from external elements. This service includes the installation of a heavy-duty vapor barrier along the floors and walls, effectively blocking moisture, pests and external air. By encapsulating your crawl space, you can prevent mold growth, reduce energy costs and improve overall indoor air quality.',
  },
  {
    id: 'backflow-testing',
    category: 'General',
    question: 'What is backflow testing and how often should it be done?',
    answer:
      'Backflow testing checks the appliance connecting drinking water to non-potable water in order to ensure the connector is maintaining separation. It’s important to have this done for your residential or commercial property at least once a year. If you don’t, you risk the water in your drinking supply becoming contaminated as a result of a broken part or corrosion.',
  },
  {
    id: 'areas-served',
    category: 'General',
    question: 'What areas do you serve?',
    answer:
      'At Clear Comfort Plumbing, Heating & Cooling, we provide HVAC and plumbing repair services throughout Holly Springs, Apex, Fuquay-Varina, NC, and the surrounding areas.',
  },
]

export const FAQ_CATEGORIES: Faq['category'][] = [
  'HVAC',
  'Plumbing',
  'Water Heater',
  'Water Filtration',
  'Crawl Space',
  'General',
]
