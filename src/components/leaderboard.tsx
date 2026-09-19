"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Teams } from "@/types/General";

export function Leaderboard(props: {
  teams: Teams[];
  userid: string;
  inIn10: boolean;
  isAdmin: boolean;
}) {
  const myTeamIndex = props.teams.findIndex((team) => team.id === props.userid);
  const myteam = props.teams[myTeamIndex];
  return (
    <Table className="font-mono text-hunt-ink">
      <TableHeader>
        <TableRow className="border-hunt-border hover:bg-transparent">
          <TableHead className="text-[10px] uppercase tracking-wide text-hunt-ink-muted">
            Rank
          </TableHead>
          <TableHead className="text-[10px] uppercase tracking-wide text-hunt-ink-muted">
            Team
          </TableHead>
          <TableHead className="text-[10px] uppercase tracking-wide text-hunt-ink-muted">
            Solved
          </TableHead>
          <TableHead className="text-right text-[10px] uppercase tracking-wide text-hunt-ink-muted">
            Score
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {props.teams
          .slice(0, !props.isAdmin ? 10 : props.teams.length)
          .map((team, index) => (
            <TableRow
              key={team.id}
              className={
                team.id === props.userid
                  ? "border-hunt-border bg-hunt-accent/10 hover:bg-hunt-accent/10"
                  : "border-hunt-border hover:bg-hunt-canvas-raised/5"
              }
            >
              <TableCell className="font-bold text-sm">{index + 1}</TableCell>
              <TableCell title={team.username} className="text-sm">
                {team.username.slice(0, 12)}
              </TableCell>
              <TableCell className="text-sm">{team.solvedCount}</TableCell>
              <TableCell className="text-right text-sm text-hunt-accent-ink">
                {team.score.toFixed(2)}
              </TableCell>
            </TableRow>
          ))}
      </TableBody>
      {/* if user is not in top 10, pin their own row below */}
      {!props.isAdmin && !props.inIn10 && myteam && (
        <TableFooter className="bg-hunt-accent/10">
          <TableRow className="border-hunt-border hover:bg-transparent">
            <TableCell className="font-bold text-sm">
              {myTeamIndex + 1}
            </TableCell>
            <TableCell className="text-sm">
              {myteam.username.slice(0, 12)}
            </TableCell>
            <TableCell className="text-sm">{myteam.solvedCount}</TableCell>
            <TableCell className="text-right text-sm text-hunt-accent-ink">
              {myteam.score.toFixed(2)}
            </TableCell>
          </TableRow>
        </TableFooter>
      )}
    </Table>
  );
}
