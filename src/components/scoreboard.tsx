"use client";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { WindowFrame } from "@/components/ui/window-frame";
import Progression from "@/components/progression";
import { Leaderboard } from "@/components/leaderboard";
import prepareChartData from "@/functions/prepareChartData";
import { Question, submission } from "@/types/General";
import { Teams } from "@/types/General";

interface QuestionWithSubmissions extends Question {
  submissions: number;
}

const scoreboard = (props: {
  userid: string;
  teams: Teams[];
  submissions: submission[];
  questionsWithSubmissions: QuestionWithSubmissions[];
  inIn10: boolean;
  isAdmin: boolean;
}) => {
  const chartData = prepareChartData(
    props.teams,
    props.submissions,
    props.questionsWithSubmissions,
  );

  return (
    <div className="w-full text-hunt-foreground p-6 md:p-8">
      <TextGenerateEffect words="Scorecard" />
      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <WindowFrame label="PROGRESSION.LOG" bodyClassName="p-4">
          <h3 className="text-xl font-display font-bold text-hunt-ink m-2 mb-4">Progression</h3>
          <div className="w-full h-[500px] p-2">
            <Progression chartData={chartData} />
          </div>
        </WindowFrame>
        <WindowFrame label="RANKINGS.LOG" bodyClassName="p-4">
          <h3 className="text-xl font-display font-bold text-hunt-ink m-2 mb-4">Leaderboard ({props.teams.length} teams)</h3>
          <div className="w-full p-2">
            <Leaderboard teams={props.teams} userid={props.userid} inIn10={props.inIn10} isAdmin={props.isAdmin}/>
          </div>
        </WindowFrame>
      </div>
    </div>
  );
};

export default scoreboard;
