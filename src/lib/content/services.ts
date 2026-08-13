import type { ServiceContent } from '../types'

/**
 * Service page content — copy sourced from clearcomfortnc.com service pages,
 * lightly edited for clarity. No invented claims.
 */
export const SERVICES: ServiceContent[] = [
  {
    slug: 'hvac',
    name: 'HVAC Services',
    navLabel: 'HVAC',
    category: 'HVAC',
    shortDescription: 'Heating, cooling, repairs, maintenance and installations.',
    heroTitle: 'HVAC Services',
    heroSubtitle:
      'The weather in North Carolina can swing from one extreme to another very quickly. We make sure you never get caught off guard with an underperforming heating or cooling system.',
    intro: [
      'Being without the right temperature control is a real pain and can even be a potential threat to your health. At Clear Comfort Plumbing, Heating & Cooling, we serve homeowners and commercial clients in Holly Springs, NC; Fuquay-Varina, NC; Apex, NC; and the entire Triangle area with superior HVAC services.',
      'When we install a new HVAC system, perform an HVAC repair service, or handle a parts replacement, we always aim to empower you by answering any questions you have and helping you learn more about how to take care of your new equipment.',
    ],
    problems: {
      title: 'Turn to our team for',
      items: [
        'Heating & cooling maintenance',
        'Partial system change-outs',
        'Full system change-outs',
        'Thermostat installation',
        'Diagnosing no-AC situations',
        'Diagnosing no-heat situations',
      ],
    },
    sections: [
      {
        heading: 'HVAC Repair Services You Can Trust',
        paragraphs: [
          'You can feel comfortable turning to Clear Comfort Plumbing, Heating & Cooling for the HVAC repair services you need whenever your HVAC unit stops working properly. The last thing you want is to be without a functioning HVAC unit on hot summer days in Holly Springs, Fuquay-Varina, or Apex. We can also help with HVAC repairs for your furnace or other heating unit during the winter months.',
        ],
      },
      {
        heading: 'The Clear Comfort “6-C” Maintenance Plan',
        paragraphs: [
          'Our convenient and effective HVAC maintenance plan ensures that your heating or cooling system stays in the best condition possible, even when it’s not in use, so it’s ready whenever you need it. The six “Cs” stand for:',
        ],
        bullets: [
          'Clean coils',
          'Check refrigerant charge',
          'Check all electrical connections, such as capacitors',
          'Clean blower wheel',
          'Clean burner',
          'Condensate lines vacuumed',
        ],
      },
    ],
    process: [
      { title: 'Reach out', description: 'Call, text, or send the form — tell us what your system is doing.' },
      { title: 'Diagnose & estimate', description: 'A technician inspects the system, explains the issue, and gives you a cost estimate.' },
      { title: 'Repair or install', description: 'We complete the work with quality parts and careful workmanship.' },
      { title: 'Walkthrough & cleanup', description: 'We answer your questions, show you the work, and clean up before we leave.' },
    ],
    faqIds: ['hvac-repair-time', 'hvac-not-turning-on', 'hvac-maintenance-schedule', 'six-c-plan'],
    ctaLabel: 'Schedule HVAC Service',
    metaTitle: 'HVAC Services for Holly Springs, Apex & Fuquay-Varina, NC | Clear Comfort',
    metaDescription:
      'Superior HVAC maintenance, repairs, thermostat installation and full system change-outs for Holly Springs, Apex, Fuquay-Varina, NC and the Triangle. Call (919) 616-4625.',
  },
  {
    slug: 'hvac-repair',
    name: 'HVAC Repair',
    navLabel: 'HVAC Repair',
    category: 'HVAC',
    shortDescription: 'Fast, professional heating and cooling repair.',
    heroTitle: 'HVAC Repairs',
    heroSubtitle:
      'No one wants to go through a hot, muggy North Carolina summer with an air conditioning unit that doesn’t provide the relief it should.',
    intro: [
      'If you’ve been putting off a repair or your unit recently broke down, there’s no need to delay getting the HVAC repair services you need or try to fix the issue yourself. Let our professional team handle it for you!',
      'Clear Comfort Plumbing, Heating & Cooling has worked with many homeowners and commercial clients throughout Holly Springs, NC; Apex, NC; and Fuquay-Varina, NC. Our experience means we can quickly identify the cause of your heating or cooling problem so we can provide the most cost-effective, efficient solution. Our HVAC repair team is here to help you restore comfort to your home, business or commercial property in no time.',
    ],
    problems: {
      title: 'Signs You May Need HVAC Repair',
      lead:
        'The summer months in North Carolina are hot and humid, and the winter months are short and cold. To ensure you are not relying on blankets to keep you warm and fans to keep you cool, you need a functioning HVAC system. Listed below are a few signs it’s time to call our professionals for an HVAC repair:',
      items: [
        'High utility bills',
        'Humming, buzzing or banging noises',
        'Your system not heating or cooling',
        'Water leaking from your unit',
        'Strange smells',
        'Weak airflow',
      ],
    },
    sections: [
      {
        heading: 'Keep Your System in Top Condition',
        paragraphs: [
          'If you’re interested in a convenient way to keep your HVAC systems in top condition, ask about the Clear Comfort “6-C” Maintenance Plan and get started with regular services.',
          'To avoid costly or urgent HVAC repair, we recommend a few easy HVAC maintenance tips you can perform yourself. It’s a good idea to change air filters regularly, at least four times a year. We also recommend vacuuming the condensate drain that directs water outside of your home and keeping debris away from your outdoor HVAC unit.',
        ],
      },
    ],
    process: [
      { title: 'Tell us the symptoms', description: 'Strange noise, weak airflow, no cooling — every detail helps us arrive prepared.' },
      { title: 'On-site diagnosis', description: 'We find the root cause and walk you through your options and costs.' },
      { title: 'Repair done right', description: 'Quality parts, careful work, and a system tested before we call it done.' },
    ],
    faqIds: ['hvac-repair-time', 'hvac-not-turning-on', 'hvac-maintenance-schedule'],
    ctaLabel: 'Schedule HVAC Repair',
    metaTitle: 'HVAC Repair for Holly Springs, Apex & Fuquay-Varina, NC | Clear Comfort',
    metaDescription:
      'Fast, professional HVAC repair for homes and businesses in Holly Springs, Apex, Fuquay-Varina, NC and beyond. Call or text (919) 616-4625 to schedule.',
  },
  {
    slug: 'plumbing',
    name: 'Plumbing Services',
    navLabel: 'Plumbing',
    category: 'Plumbing',
    shortDescription: 'Repairs, installations, fixtures, leaks, clogs and water heaters.',
    heroTitle: 'Plumbing Services',
    heroSubtitle:
      'We use plumbing every single day. The fixtures and internal network of pipes behind them need to run smoothly, without any interruption or mishaps.',
    intro: [
      'The first step to reliable plumbing is proper installation by a professional and trusted plumbing company. Clear Comfort Plumbing, Heating & Cooling is the local, family-owned and -operated business to rely on in Holly Springs, NC; Apex, NC; Fuquay-Varina, NC; and the entire Triangle area for all of your plumbing repair, installation, and maintenance needs.',
      'You can also count on us to take care of the plumbing for property remodels and updates, including water heater repairs and replacements, as well as “rough-in” and “trim-out” plumbing projects.',
    ],
    problems: {
      title: 'Our team of specialists can work on',
      items: ['Toilets', 'Sinks', 'Dishwashers', 'Washing machines', 'Garbage disposals', 'Water heaters'],
    },
    sections: [
      {
        heading: 'Water Heater Repair',
        paragraphs: [
          'A functional water heater is essential to keep your home comfortable and functional. If your water heater begins to malfunction, it disrupts your daily routines in ways you might not even expect. Regular maintenance and acting quickly when you suspect you need water heater repair can prevent potentially serious issues, up to and including water damage.',
          'Common signs that your water heater needs attention include inconsistent water temperature, strange noises such as rumbling or popping, water discoloration, or a sudden unexplained spike in your energy bills. If you notice water pooling around the base of the unit or experience a persistent lack of hot water, it’s time to call our professionals immediately.',
        ],
      },
    ],
    process: [
      { title: 'Describe the problem', description: 'Leak, clog, fixture, or remodel — tell us what you need.' },
      { title: 'Estimate up front', description: 'We assess the job and give you a clear cost estimate before work begins.' },
      { title: 'Fix and verify', description: 'We complete the repair or installation and test everything before we leave.' },
    ],
    faqIds: ['plumbing-repair-signs', 'plumbing-appliances', 'frequent-clogs', 'water-heater-repair-or-replace'],
    ctaLabel: 'Request Plumbing Service',
    metaTitle: 'Plumbing Services for Holly Springs, Apex & Fuquay-Varina, NC | Clear Comfort',
    metaDescription:
      'Family-owned plumbing repair, installation and maintenance across the Triangle — toilets, sinks, disposals, water heaters and more. Call (919) 616-4625.',
  },
  {
    slug: 'plumbing-repair',
    name: 'Plumbing Repair',
    navLabel: 'Plumbing Repair',
    category: 'Plumbing',
    shortDescription: 'Leaks, clogs, toilets, water heaters — fixed right.',
    heroTitle: 'Plumbing Repairs',
    heroSubtitle:
      'You never know when the next plumbing problem will happen — and these problems can become emergencies very quickly.',
    intro: [
      'That’s why it’s important to stay prepared with the name of a trusted and experienced plumber in your community. In Holly Springs, NC; Apex, NC; Fuquay-Varina, NC; and the entire Triangle area, that name is Clear Comfort Plumbing, Heating & Cooling.',
      'We can help with the big, messy problems like a toilet overflow or trickier issues like an underperforming water heater or an unidentified leak. Our professional plumbers can meet all your plumbing repair and service needs quickly and efficiently, without trying to sell you something you don’t need.',
    ],
    problems: {
      title: 'Turn to our highly trained professionals if you ever need help with',
      items: [
        'Toilet repairs',
        'Sink repair',
        'Water heater repair',
        'General plumbing repair',
        'Garbage disposal repair',
        'Clogs',
        'Leaks',
      ],
    },
    sections: [
      {
        heading: 'The Importance of Professional Plumbing Repair',
        paragraphs: [
          'Plumbing issues can range from minor inconveniences to major disasters. If you leave them unaddressed, they can cause potentially significant damage to your home. While it might be tempting to tackle these issues on your own, working with our professionals is the best way to ensure the job is done correctly.',
        ],
        bullets: [
          'Experience — our plumbing repair professionals have the training and certification required to handle a wide range of plumbing issues, and can detect potential problems before they escalate.',
          'Equipment — our team comes equipped with the right tools to handle any plumbing repair, from simple leaks to complex pipe replacements.',
          'Safety — plumbing repairs can involve hazards such as exposure to harmful substances, electrical risks, and potential flooding. Our team is trained to handle these risks safely.',
          'Long-term solutions — DIY fixes often provide temporary solutions that can lead to recurring problems. Professional repairs address the root cause of the issue.',
          'Save time & money — professional repair reduces the number of visits you’ll need and keeps your system functioning optimally for years to come.',
        ],
      },
    ],
    process: [
      { title: 'Call or send the form', description: 'Describe the problem — we’ll give you a cost estimate and set you up for service.' },
      { title: 'Diagnose the root cause', description: 'We identify the real issue, not just the symptom.' },
      { title: 'Lasting repair', description: 'High-quality materials and proper tools for safe, long-term solutions.' },
    ],
    faqIds: ['plumbing-repair-signs', 'frequent-clogs', 'plumbing-appliances'],
    ctaLabel: 'Request Plumbing Repair',
    metaTitle: 'Plumbing Repair for Holly Springs, Apex & Fuquay-Varina, NC | Clear Comfort',
    metaDescription:
      'Trusted plumbing repair for leaks, clogs, toilets, disposals and water heaters throughout the Triangle. Call or text (919) 616-4625 for an estimate.',
  },
  {
    slug: 'water-heater-repair',
    name: 'Water Heater Repair',
    navLabel: 'Water Heater',
    category: 'Plumbing',
    shortDescription: 'Diagnosis and repair for tanks that quit heating.',
    heroTitle: 'Water Heater Repair',
    heroSubtitle:
      'If your water heater has stopped producing hot water, there may not be a moment to spare. Nobody should be forced to endure frigid showers!',
    intro: [
      'The experienced professionals at Clear Comfort Plumbing, Heating & Cooling are standing by to lend a helping hand with affordable water heater repair services, ensuring your ultimate comfort.',
      'Our team makes use of the industry’s latest diagnostic tools to uncover the source of your water heater issues in no time at all. We’re equipped to repair damaged pilot lights, heating elements, pressure relief valves, anode rods and much more.',
    ],
    problems: {
      title: 'Signs It’s Time for a Water Heater Repair',
      lead:
        'Like any appliance, your water heater can show signs of wear and tear. Ignoring these warning signals could lead to more significant issues or even a complete failure:',
      items: [
        'Insufficient hot water — showers run cold too quickly, or there isn’t enough hot water for your household',
        'Fluctuating water temperatures — water randomly alternates between hot and cold during use',
        'Low water pressure — sediment build-up inside the tank or pipes restricting flow',
        'Unusual noises — rumbling, popping, or banging sounds from hardened sediment',
        'Rusty or discolored water — possible corrosion inside the tank or pipes',
        'Water leaks around the unit — even a small leak can indicate a serious issue',
        'High energy bills — a struggling heater uses more energy than it should',
      ],
    },
    sections: [
      {
        heading: 'Contact Our Water Heater Repair Experts Today',
        paragraphs: [
          'For years, our certified technicians have assisted property owners throughout Holly Springs, NC; Apex, NC; Fuquay-Varina, NC and the surrounding communities. Not only do we offer prompt turnaround times, but our local clients gain access to some of the area’s most competitive rates.',
        ],
      },
    ],
    process: [
      { title: 'Call as soon as you notice trouble', description: 'Early attention prevents water damage and bigger repairs.' },
      { title: 'Modern diagnostics', description: 'We pinpoint the failing component — element, thermostat, valve, or sediment.' },
      { title: 'Repair or honest advice', description: 'If a replacement makes more sense than a repair, we’ll tell you straight.' },
    ],
    faqIds: ['water-heater-repair-or-replace', 'water-heater-leaking'],
    ctaLabel: 'Schedule Water Heater Repair',
    metaTitle: 'Water Heater Repair for Holly Springs, Apex & Fuquay-Varina, NC | Clear Comfort',
    metaDescription:
      'Affordable water heater repair — pilot lights, heating elements, valves, anode rods and more — across the Triangle. Call or text (919) 616-4625.',
  },
  {
    slug: 'water-filtration-services',
    name: 'Water Filtration Services',
    navLabel: 'Water Filtration',
    category: 'Home Environment',
    shortDescription: 'Clean, safe and great-tasting water solutions.',
    heroTitle: 'Water Filtration Services',
    heroSubtitle:
      'Our goal is to ensure you have access to clean, safe, and great-tasting water right from your tap.',
    intro: [
      'At Clear Comfort Plumbing, Heating & Cooling, we are dedicated to providing top-notch water filtration services to the residents and businesses of Southern Wake County. With a variety of filtration options available, we can customize a solution that fits your specific needs.',
      'Water is essential for our daily lives, and having clean water is crucial for our health and well-being. Unfortunately, tap water can contain contaminants such as chlorine, lead, bacteria and other impurities. Our water filtration systems are designed to remove these contaminants, providing water that is safe to drink while enhancing its taste and quality.',
    ],
    problems: {
      title: 'Benefits of Our Water Filtration Systems',
      items: [
        'Healthier water — removal of harmful contaminants ensures your water is safe to drink and use',
        'Cost savings — save money on bottled water and reduce wear and tear on plumbing and appliances',
        'Environmental benefits — reduce plastic waste by eliminating the need for bottled water',
        'Improved taste and odor — enjoy fresh, clean water with every sip',
        'Peace of mind — know that your family is drinking and using safe water every day',
      ],
    },
    sections: [
      {
        heading: 'Our Water Filtration Options',
        numbered: [
          {
            title: 'Whole-House Water Filtration Systems',
            description:
              'Installed at the point where water enters your home so every tap and appliance has filtered water. Improved water quality throughout your home, protection for plumbing and appliances from scale and sediment buildup, and healthier skin and hair from reduced chlorine and other chemicals.',
          },
          {
            title: 'Under-Sink Water Filters',
            description:
              'Installed directly under your kitchen sink, providing filtered water for cooking and drinking. Convenient, space-saving, and a cost-effective solution for high-quality water filtration.',
          },
          {
            title: 'Reverse Osmosis Systems',
            description:
              'One of the most effective methods for removing a wide range of contaminants, using a multi-stage filtration process. Highly purified water by removing up to 99% of contaminants, reduction of heavy metals, bacteria and viruses, and great-tasting water with improved clarity and purity.',
          },
          {
            title: 'UV Water Purifiers',
            description:
              'Use ultraviolet light to kill bacteria, viruses and other microorganisms — a chemical-free method of disinfection and a must for well water. Effective elimination of harmful pathogens without altering the taste or smell of your water.',
          },
        ],
      },
      {
        heading: 'Why Choose Us?',
        paragraphs: [
          'Our team of experts will work with you to assess your needs and recommend the best filtration system for your home or business. We offer professional installation and ongoing maintenance to ensure your system is always performing at its best.',
        ],
      },
    ],
    process: [
      { title: 'Water assessment', description: 'We evaluate your water and your household’s needs.' },
      { title: 'Tailored recommendation', description: 'The right system for your situation — never an upsell.' },
      { title: 'Professional installation', description: 'Installed cleanly and tested thoroughly.' },
      { title: 'Ongoing maintenance', description: 'Filter changes and check-ups to keep performance at its best.' },
    ],
    faqIds: ['filtration-options', 'areas-served'],
    ctaLabel: 'Explore Water Filtration',
    metaTitle: 'Water Filtration Services for Holly Springs, Apex & Fuquay-Varina, NC | Clear Comfort',
    metaDescription:
      'Whole-house filtration, under-sink filters, reverse osmosis and UV purification for Southern Wake County homes and businesses. Call (919) 616-4625.',
  },
  {
    slug: 'backflow-services',
    name: 'Backflow Services',
    navLabel: 'Backflow',
    category: 'Home Environment',
    shortDescription: 'Backflow prevention and annual testing.',
    heroTitle: 'Backflow Services',
    heroSubtitle:
      'Keeping residential and commercial clients throughout the Triangle area safe and healthy with efficient, competent backflow testing.',
    intro: [
      'Clear Comfort Plumbing, Heating & Cooling offers convenient backflow testing services through our sister company, Cary Backflow. We would be happy to help keep any residential or commercial client throughout the Triangle area safe and healthy.',
      'Even if you’re unfamiliar with the practice of backflow testing, it’s never too late to get informed. Backflow testing checks the appliance connecting drinking water to non-potable water in order to ensure the connector is maintaining separation. It’s important to have this done for your residential or commercial property at least once a year — otherwise, you risk the water in your drinking supply becoming contaminated as a result of a broken part or corrosion.',
    ],
    sections: [
      {
        heading: 'Let Us Test Your Water',
        paragraphs: [
          'Contact us today to learn more about what our sister company can do for you in terms of backflow testing and other services.',
          'We can help you fix any problem we find during backflow testing, so don’t hesitate to reach out with any questions or concerns!',
        ],
      },
    ],
    process: [
      { title: 'Schedule your annual test', description: 'Required at least once a year for residential and commercial properties.' },
      { title: 'Certified testing', description: 'We verify your backflow preventer is maintaining separation.' },
      { title: 'Repairs if needed', description: 'We can fix any problem we find during testing.' },
    ],
    faqIds: ['backflow-testing', 'areas-served'],
    ctaLabel: 'Schedule Backflow Testing',
    metaTitle: 'Backflow Services for Holly Springs, Apex & Fuquay-Varina, NC | Clear Comfort',
    metaDescription:
      'Annual backflow testing and repairs for residential and commercial properties throughout the Triangle, via our sister company Cary Backflow. Call (919) 616-4625.',
  },
  {
    slug: 'crawl-space-services',
    name: 'Crawl Space Services',
    navLabel: 'Crawl Space',
    category: 'Home Environment',
    shortDescription: 'Encapsulation, moisture barriers, dehumidifiers and ductwork.',
    heroTitle: 'Crawl Space Encapsulation',
    heroSubtitle:
      'Seal off your home’s crawl space from external elements — prevent mold growth, reduce energy costs and improve indoor air quality.',
    intro: [
      'Crawl space encapsulation seals off your home’s crawl space from external elements. This service includes the installation of a heavy-duty vapor barrier along the floors and walls, effectively blocking moisture, pests and external air.',
      'At Clear Comfort Plumbing, Heating & Cooling, we are dedicated to providing top-notch home improvement services right here in Wake County, NC. We are not just a service provider; we are your neighbors, deeply invested in maintaining the health and comfort of our community’s homes.',
    ],
    sections: [
      {
        heading: 'Moisture Barriers',
        paragraphs: [
          'Moisture barriers are essential for maintaining the structural integrity of your home. They prevent ground moisture from seeping into your crawl space or basement, protecting wooden structures from rot and mold. Our moisture barrier installation involves placing high-quality, durable liners on the ground that resist punctures and tears, ensuring long-lasting protection.',
        ],
      },
      {
        heading: 'Dehumidifier Installation',
        paragraphs: [
          'Excess humidity can lead to uncomfortable living conditions and health issues. Our dehumidifier installation services involve assessing your home’s humidity levels and installing a suitable dehumidification system. This system will help maintain optimal humidity levels, making your home more comfortable and preventing the growth of mold and mildew.',
        ],
      },
      {
        heading: 'Ductwork Replacement',
        paragraphs: [
          'Over time, ductwork can deteriorate, become leaky, or get clogged with debris, reducing your HVAC system’s efficiency and compromising air quality. Our ductwork replacement service includes removing old, inefficient ducts and installing new, airtight ducting. This not only improves your HVAC system’s efficiency, but also enhances the quality of the air in your home.',
        ],
      },
    ],
    process: [
      { title: 'Crawl space assessment', description: 'We inspect moisture, air quality, insulation and ductwork.' },
      { title: 'Tailored plan', description: 'Solutions matched to your home’s specific needs — never one-size-fits-all.' },
      { title: 'Careful installation', description: 'Vapor barriers, dehumidifiers, or new ductwork installed with precision.' },
    ],
    faqIds: ['crawl-space-encapsulation', 'areas-served'],
    ctaLabel: 'Request Crawl Space Assessment',
    metaTitle: 'Crawl Space Services for Holly Springs, Apex & Fuquay-Varina, NC | Clear Comfort',
    metaDescription:
      'Crawl space encapsulation, moisture barriers, dehumidifier installation and ductwork replacement in Wake County, NC. Call or text (919) 616-4625.',
  },
]

export function getService(slug: string): ServiceContent | undefined {
  return SERVICES.find((s) => s.slug === slug)
}

export const SERVICE_CATEGORIES: { label: string; slugs: string[] }[] = [
  { label: 'HVAC', slugs: ['hvac', 'hvac-repair'] },
  { label: 'Plumbing', slugs: ['plumbing', 'plumbing-repair', 'water-heater-repair'] },
  { label: 'Home Environment', slugs: ['water-filtration-services', 'crawl-space-services', 'backflow-services'] },
]
