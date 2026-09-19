import Scoreboard from "@/components/scoreboard";
import { db } from "@/drizzle";
import calculateScore from "@/lib/game/individualScore";
import { auth } from "@/lib/server/auth";

const ScoreboardPage = async () => {
  const payload = await auth();
  const [questions, submissions, users] = await Promise.all([
    db.query.questionTable.findMany({
      columns: {
        flag: false,
      },
    }),
    db.query.submissionTable.findMany({}),
    db.query.userTable.findMany({
      columns: {
        password: false,
      },
    }),
  ]);

  const questionsById = new Map(
    questions.map((question) => {
      const submissionCount = submissions.filter(
        (submission) => submission.question_id === question.id,
      ).length;
      return [question.id, { ...question, submissions: submissionCount }];
    }),
  );

  // Sum calculateScore over each user's own submission rows directly —
  // no assumption about ordering, contiguity, or how many challenges
  // exist, unlike the old `for (let i = 1; i < user.progress; i++)` loop
  // this replaces (that loop assumed chapters 1..progress-1 existed
  // contiguously, which doesn't hold once challenges are independently
  // solvable in any order). Mirrors the pattern already used in
  // src/lib/game/prepareChartData.ts.
  const teams = users
    .map((user) => {
      const userSubmissions = submissions.filter(
        (submission) => submission.user_id === user.id,
      );
      let userScore = 0;
      for (const submission of userSubmissions) {
        const question = questionsById.get(submission.question_id);
        if (!question) continue;
        userScore += calculateScore(
          question.score,
          submission.position,
          question.submissions,
        );
      }
      return {
        ...user,
        score: userScore,
        solvedCount: userSubmissions.length,
      };
    })
    .sort((a, b) => b.score - a.score);

  // check if payload.id is in top 10 teams or not
  const inIn10 = teams.slice(0, 10).some((team) => team.id === payload.id);

  return (
    <Scoreboard
      teams={teams}
      userid={payload.id}
      inIn10={inIn10}
      isAdmin={payload.role === "admin"}
    />
  );
};

export default ScoreboardPage;
