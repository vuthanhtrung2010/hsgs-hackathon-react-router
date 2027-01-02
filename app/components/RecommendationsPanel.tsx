import { getRatingClass, type RatingThresholds } from "~/lib/rating";
import type { Recommendations } from "~/lib/server-actions/users";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBookOpen,
  faLightbulb,
  faTrophy,
  faExternalLinkAlt,
} from "@fortawesome/free-solid-svg-icons";

interface RecommendationsProps {
  recommendations?: Recommendations[];
  userRating: number;
  courseId: string;
  courseName?: string;
  thresholds?: RatingThresholds;
}

export default function RecommendationsPanel({
  recommendations,
  userRating,
  courseId,
  courseName,
  thresholds,
}: RecommendationsProps) {
  if (!recommendations || recommendations.length === 0) {
    return (
      <div className="bg-card border rounded-2xl p-4 sm:p-6 h-fit">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <FontAwesomeIcon icon={faLightbulb} className="text-yellow-500" />
          Recommendations
        </h2>
        {courseName && (
          <p className="text-xs text-muted-foreground mt-1 mb-4">
            {courseName}
          </p>
        )}
        <div className={`text-center py-8 ${courseName ? "" : "mt-4"}`}>
          <p className="text-muted-foreground">
            No recommendations available yet.
          </p>
        </div>
      </div>
    );
  }

  // Sort recommendations by rating difficulty
  const sortedRecommendations = [...recommendations].sort(
    (a, b) => a.rating - b.rating,
  );

  return (
    <div className="bg-card border rounded-2xl p-4 sm:p-6 h-fit">
      <div className="mb-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <FontAwesomeIcon icon={faLightbulb} className="text-yellow-500" />
          Recommended Problems
        </h2>
        {courseName && (
          <p className="text-xs text-muted-foreground mt-1">{courseName}</p>
        )}
      </div>

      <div className="space-y-3">
        {sortedRecommendations.map((rec) => {
          const difficultyLevel = rec.rating - userRating;
          let difficultyIcon = faBookOpen;
          let difficultyColor = "text-blue-500";
          let difficultyText = "Good Match";

          if (difficultyLevel > 300) {
            difficultyIcon = faTrophy;
            difficultyColor = "text-red-500";
            difficultyText = "Challenge";
          } else if (difficultyLevel < -200) {
            difficultyIcon = faBookOpen;
            difficultyColor = "text-green-500";
            difficultyText = "Practice";
          }

          const quizUrl = rec.canvasUrl || "#"; // Use the canvasUrl provided by the backend

          return (
            <a
              key={rec.quizId}
              href={quizUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block border rounded-lg p-4 hover:bg-muted/50 hover:border-primary/50 transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-medium text-sm line-clamp-2 flex-1 mr-2 group-hover:text-primary transition-colors">
                  {rec.quizName}
                </h3>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <FontAwesomeIcon
                    icon={difficultyIcon}
                    className={`w-3 h-3 ${difficultyColor}`}
                  />
                  <FontAwesomeIcon
                    icon={faExternalLinkAlt}
                    className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors ml-1"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-medium ${getRatingClass(rec.rating, thresholds)}`}
                  >
                    {rec.rating}
                  </span>
                </div>
                <span className={`${difficultyColor} font-medium`}>
                  {difficultyText}
                </span>
              </div>

              {Math.abs(difficultyLevel) > 0 && (
                <div className="mt-1 text-xs text-muted-foreground">
                  {difficultyLevel > 0 ? "+" : ""}
                  {difficultyLevel} from your rating
                </div>
              )}
            </a>
          );
        })}
      </div>

      {/* Summary */}
      <div className="mt-4 pt-4 border-t border-border">
        <div className="text-xs text-muted-foreground space-y-1">
          <div className="flex items-center justify-between">
            <span>Total problems:</span>
            <span className="font-medium">{recommendations.length}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Avg. difficulty:</span>
            <span
              className={`font-medium ${getRatingClass(
                Math.round(
                  recommendations.reduce((sum, rec) => sum + rec.rating, 0) /
                    recommendations.length,
                ),
                thresholds,
              )}`}
            >
              {Math.round(
                recommendations.reduce((sum, rec) => sum + rec.rating, 0) /
                  recommendations.length,
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
