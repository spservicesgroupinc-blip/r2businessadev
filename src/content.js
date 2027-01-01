export const stages = ['Strategy', 'Web & marketing', 'Follow-up', 'Results']
export const topics = [
  {
    label:'Business goals', icon:'target', tier:0, service:'Business strategy',
    heading:'Which jobs do you want more of?',
    body:'Take an insulation contractor who wants more attic jobs close to home. A busy inbox means very little if every request is for the wrong kind of work.',
    then:'We start with the services you want to sell, the area you cover, and the number of new jobs your team can handle. Those choices shape the whole site.'
  },
  {
    label:'Brand identity', icon:'brand', tier:0, service:'Brand identity',
    heading:'Give people a reason to choose you.',
    body:'A homeowner has to feel comfortable letting your crew through the front door. A photo of your team, a clear explanation of the work, and a real before-and-after can answer questions a logo alone can’t.',
    then:'We bring your visual identity, photos, and language together so customers recognize the same business from the first ad to the estimate.'
  },
  {
    label:'Your audience', icon:'people', tier:0, service:'Audience research',
    heading:'Find out what they’re looking for.',
    body:'A homeowner might search for “why is my upstairs so hot?” long before they search for an insulation company.',
    then:'We use the questions customers ask on the phone, the towns you serve, and local search terms to plan pages that meet people where they are.'
  },
  {
    label:'Web & mobile', icon:'web', tier:1, service:'Website development',
    heading:'Make the next step easy.',
    body:'A visitor finds the attic insulation page on a phone. They can see the work, check the service area, and request an estimate without hunting for a phone number.',
    then:'We build that path into your website. A custom app can pick it up in the field, where your crew needs photos, job notes, and a schedule.'
  },
  {
    label:'Marketing', icon:'reach', tier:1, service:'Local search & marketing',
    heading:'Send each click to the right page.',
    body:'An ad for attic insulation should lead straight to attic insulation. The homeowner sees the answer they came for and a clear way to get an estimate.',
    then:'We connect local search, your Google Business Profile, and campaigns to specific landing pages. We can track which sources bring in requests.'
  },
  {
    label:'Lead follow-up', icon:'flow', tier:2, service:'AI & automation',
    heading:'Keep the conversation moving.',
    body:'A request arrives while the crew is on a job. An automated reply confirms receipt, the office gets the details, and a reminder puts the call on someone’s schedule.',
    then:'We connect forms, calendars, and customer records. AI can draft a reply or summarize a request for your team to review.'
  },
  {
    label:'Profitable business', icon:'trend', tier:3, service:'Sales tracking & reporting',
    heading:'Which jobs make you the most money?',
    body:'Two attic jobs can bring in the same revenue. If one takes an extra day of labor and a second trip across town, you keep less of what you earned.',
    then:'We can connect each sale to the campaign that brought it in and show what’s left after marketing, labor, materials, and overhead. Use those margins to decide which jobs to pursue, what to charge, and where to advertise.'
  }
]
export const ties = [[0,3],[1,3],[1,4],[2,4],[3,5],[4,5],[5,6]]

export const services = [
  {
    title:'Websites', icon:'web', price:'Custom quote', topic:'Website development',
    summary:'A site you own, built for phones and ready for inquiries.',
    heading:'Give customers a place to start.',
    text:'Tell us what you sell and what a good lead looks like. We’ll plan the pages, write the calls to action, and build a site that makes it easy to call, book, or ask for a quote.',
    options:['Landing pages and full business websites','Copywriting and service pages','Quote forms, booking, and online ordering'],
    note:'You own the finished site. We’ll scope the pages, features, and integrations you need before quoting the project.'
  },
  {
    title:'Mobile apps', icon:'phone', price:'Custom quote', topic:'Custom mobile app',
    summary:'Booking, orders, and job details in your team’s pocket.',
    heading:'Take the work with you.',
    text:'Give customers a place to rebook, or give your crew one place to check the schedule and update a job. We design around the people using the app every day.',
    options:['Customer accounts and order history','Field forms, photos, and job notes','Scheduling, reminders, and notifications'],
    note:'We’ll map the screens, devices, and systems you need to connect before quoting the build.'
  },
  {
    title:'Marketing', icon:'reach', price:'Custom quote', topic:'Local search & marketing',
    summary:'Branding, local search, and campaigns for the work you want.',
    heading:'Help the right customers find you.',
    text:'Start with the customers you want to reach. We can develop your brand, improve how your business appears in local search, and build campaigns around specific services.',
    options:['Business positioning and visual identity','Google Business Profile and local SEO','Campaign landing pages and sales reporting'],
    note:'We’ll agree on the audience, channel, and action you want to measure before recommending a budget.'
  },
  {
    title:'Automation', icon:'flow', price:'Free AI audit', topic:'Free AI audit',
    summary:'Follow up on leads and cut down on repetitive paperwork.',
    heading:'Where does your team lose time?',
    text:'Walk us through one task you repeat every week. We’ll look at the steps that software could handle and identify where a person should make the call.',
    options:['Lead routing, follow-ups, and appointment reminders','Quote and invoice workflows','AI summaries and owner reports'],
    note:'The AI audit is free. We’ll scope and quote any software or integrations you decide to build.'
  }
]

const paths={
  target:'M20.5 9a9 9 0 1 1-5.5-5.5M16.8 11a5 5 0 1 1-3.8-3.8M12 12l5.5-5.5M17 7V4l3-3v3h3l-3 3z',
  brand:'m3 3 14 4 3 8-5 5-8-3zM3 3l7 7m4 2a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM19 14l3 3-5 5-3-3',
  web:'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM2 9h20M6 6.5h.2m3 0h.2M9 9v11',
  phone:'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm2 3h4m-3 14h2',
  reach:'M3 9h5l11-5v16L8 15H3zM8 9v6M5 15l2 6h4l-2-5M22 10v4',
  trend:'M3 4v16h18M6 15l5-6 4 3 6-8M15 4h6v6',
  people:'M15 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 21v-2c0-3 2-5 5-5h6c3 0 5 2 5 5v2m-1-17a4 4 0 0 1 0 7m4 10v-2c0-2.3-.7-3.9-2.8-4.6',
  right:'M3 12h17m-7-7 7 7-7 7',left:'M21 12H4m7-7-7 7 7 7',up:'M12 21V4m-7 7 7-7 7 7',down:'M12 3v18m-7-7 7 7 7-7',
  arrow:'M5 19 19 5M6 5h13v13',chevron:'m6 9 6 6 6-6',
  play:'M6.5 3.5 20 12 6.5 20.5Z',pause:'M7 5v14m10-14v14',restart:'M3.7 6.8V2m0 4.8h5M4 7a9.1 9.1 0 1 1-1 7',
  close:'M5 5l14 14M19 5 5 19',menu:'M2 8h20M2 16h20',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
  expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',layers:'M2 7 12 2l10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',
  flow:'M3 3h6v6H3zM15 15h6v6h-6zM9 6h7a2 2 0 0 1 2 2v7M6 9v7a2 2 0 0 0 2 2h7'
}
export const drawPath=(name)=>paths[name]
export const icon=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${name==='pause'?3.3:1.7}" stroke-linecap="${name==='pause'?'butt':'round'}" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
