'use client';
import Members from '@/components/Members';
import ClubLocation from '@/components/ClubLocation';
import PlanningEditor from '@/components/PlanningEditor';

export default function Club() {
  return (<div className="grid gap-10">
    <PlanningEditor />
    <Members />
    <ClubLocation />
  </div>);
}
