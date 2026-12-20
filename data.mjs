export const modules=['Projects','Clients','Finance','Hiring','Sales'];
export const clients=[
{id:'sunrise',name:'Sunrise Foods',initials:'SF',color:'peach',contact:'Ananya Rao',role:'Brand Manager',email:'ananya@example.com',call:'10:10 AM',when:'Today, 9:42 AM',message:'Thanks for the first cut. Could we make the opening more energetic and keep the logo on screen for two extra seconds? Let’s align on the new launch date during our call.',health:'Needs attention'},
{id:'bloom',name:'Bloom Skincare',initials:'BS',color:'lilac',contact:'Kavya Mehta',role:'Marketing Lead',email:'kavya@example.com',call:'2:30 PM',when:'Yesterday, 4:30 PM',message:'The colour direction looks great. Please share the alternate pack shot before we approve the final version.',health:'In review'},
{id:'kestrel',name:'Kestrel Motors',initials:'KM',color:'mint',contact:'Dev Patel',role:'Campaign Lead',email:'dev@example.com',call:'Tomorrow, 11:00 AM',when:'Yesterday, 11:15 AM',message:'We have confirmed the shoot location. Let us know if the production schedule changes.',health:'On track'}];
export const records=[
{id:'P-101',module:'Projects',client:'sunrise',title:'Launch film — revised opening',detail:'Revise the first 5 seconds and extend logo hold.',owner:'Sana Dutt',due:'Today, 12 PM',wait:'us',status:'In progress',urgent:true},
{id:'P-102',module:'Projects',client:'sunrise',title:'Storyboard approval',detail:'V3 was sent yesterday; approval needed before shoot.',owner:'Riya Menon',due:'Today, 11 AM',wait:'client',status:'Awaiting approval',urgent:true},
{id:'P-103',module:'Projects',client:'bloom',title:'Alternate pack shot',detail:'Prepare and send alternate product shot.',owner:'Jia Tan',due:'Today, 3 PM',wait:'us',status:'In progress',urgent:true},
{id:'P-104',module:'Projects',client:'kestrel',title:'Production schedule',detail:'Location confirmed; circulate updated schedule.',owner:'Riya Menon',due:'Tomorrow',wait:'us',status:'On track',urgent:false},
{id:'C-201',module:'Clients',client:'sunrise',title:'Confirm launch date',detail:'Client to confirm revised date on upcoming call.',owner:'Arjun Kale',due:'Today, 10:10 AM',wait:'client',status:'Awaiting response',urgent:true},
{id:'C-202',module:'Clients',client:'bloom',title:'Share campaign recap',detail:'Summarize last week’s discussion in an email.',owner:'Arjun Kale',due:'Today, 4 PM',wait:'us',status:'To do',urgent:true},
{id:'C-203',module:'Clients',client:'kestrel',title:'Schedule check-in',detail:'Next call booked for tomorrow.',owner:'Arjun Kale',due:'Tomorrow',wait:'none',status:'Scheduled',urgent:false},
{id:'F-301',module:'Finance',client:'sunrise',title:'Invoice INV-018 · ₹48,000',detail:'Deposit invoice; payment is 3 days overdue.',owner:'Maya Singh',due:'Overdue · 3 days',wait:'client',status:'Overdue',urgent:true},
{id:'F-302',module:'Finance',client:'sunrise',title:'Revised production estimate · ₹12,000',detail:'Send estimate for additional editing hours.',owner:'Maya Singh',due:'Today, 2 PM',wait:'us',status:'To do',urgent:true},
{id:'F-303',module:'Finance',client:'bloom',title:'Invoice INV-022 · ₹32,000',detail:'Final payment received.',owner:'Maya Singh',due:'Paid',wait:'none',status:'Done',urgent:false},
{id:'H-401',module:'Hiring',client:'sunrise',title:'Freelance colourist shortlist',detail:'Review two available colourists for the launch film.',owner:'Neha Verma',due:'Today, 1 PM',wait:'us',status:'Review needed',urgent:true},
{id:'H-402',module:'Hiring',client:'kestrel',title:'Camera operator availability',detail:'Crew booking confirmed for next shoot.',owner:'Neha Verma',due:'Next week',wait:'none',status:'Confirmed',urgent:false},
{id:'S-501',module:'Sales',client:'sunrise',title:'Q1 retainer proposal · ₹1,80,000',detail:'Client reviewing proposed monthly deliverables.',owner:'Mihir Kapoor',due:'Today, 5 PM',wait:'client',status:'Proposal sent',urgent:true},
{id:'S-502',module:'Sales',client:'bloom',title:'Summer campaign scope',detail:'Prepare scope and send draft proposal.',owner:'Mihir Kapoor',due:'Tomorrow',wait:'us',status:'Draft',urgent:false},
{id:'S-503',module:'Sales',client:'kestrel',title:'EV campaign renewal',detail:'Discovery call scheduled for next week.',owner:'Mihir Kapoor',due:'Next week',wait:'none',status:'Scheduled',urgent:false}
];
export const accessible=role=>role==='editor'?['Projects','Clients']:modules;
export const visibleRecords=(role,rows=records)=>rows.filter(r=>accessible(role).includes(r.module));
export const actionRecords=(role,rows=records)=>visibleRecords(role,rows).filter(r=>r.urgent);
export const clientRecords=(id,role,rows=records)=>visibleRecords(role,rows).filter(r=>r.client===id);

// The demo clock is fixed at 10 AM. Rank past-due items before today's meetings.
function deadlineMinutes(item) {
  if (item.status === 'Overdue') return -1;
  const match = item.due.match(/(\d+)(?::(\d+))? (AM|PM)/);
  if (!match) return Infinity;
  return ((Number(match[1]) % 12) + (match[3] === 'PM' ? 12 : 0)) * 60 + Number(match[2] || 0);
}
export function morningQueue(role) {
  return actionRecords(role).sort((a,b) => deadlineMinutes(a) - deadlineMinutes(b));
}
