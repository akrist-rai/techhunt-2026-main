"use client";
import { DashPanel } from "@/components/dash-panel";
import { Leaderboard } from "@/components/leaderboard";
import { Teams } from "@/types/General";

// Just the leaderboard, in the same fixed box every dash page uses — no
// progression chart competing for the same space. Rows beyond what fits
// scroll inside the box instead of growing it.
const Scoreboard = (props: {
  userid: string;
  teams: Teams[];
  inIn10: boolean;
  isAdmin: boolean;
}) => {
  return (
    <DashPanel label={`RANKINGS.LOG — ${props.teams.length} TEAMS`}>
      <Leaderboard
        teams={props.teams}
        userid={props.userid}
        inIn10={props.inIn10}
        isAdmin={props.isAdmin}
      />
    </DashPanel>
  );
};

export default Scoreboard;
