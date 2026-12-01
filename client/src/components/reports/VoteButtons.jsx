import { ThumbsDown, ThumbsUp } from 'lucide-react';
import { Button } from '../common/Button';

export function VoteButtons({
  report,
  currentUserId,
  isAuthenticated,
  onVote,
  isVoting = false,
}) {
  const isOwnReport =
    Boolean(currentUserId && report?.reporter?._id && currentUserId === report.reporter._id);
  const isClosed = report?.status === 'resolved' || report?.status === 'rejected';
  const ineligible = !isAuthenticated || isOwnReport || isClosed;

  let helperReason = '';
  if (!isAuthenticated) {
    helperReason = 'Sign in to confirm or dispute this barrier report.';
  } else if (isOwnReport) {
    helperReason = 'You cannot vote on a report you submitted.';
  } else if (isClosed) {
    helperReason = `Voting is closed because this report is ${report.status}.`;
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant={report?.userVote === 'confirm' ? 'teal' : 'outline'}
          size="md"
          disabled={ineligible || isVoting || report?.userVote === 'confirm'}
          leftIcon={ThumbsUp}
          onClick={() => onVote('confirm')}
          aria-pressed={report?.userVote === 'confirm'}
        >
          Confirm ({report?.confirmCount ?? 0})
        </Button>

        <Button
          type="button"
          variant={report?.userVote === 'dispute' ? 'danger' : 'outline'}
          size="md"
          disabled={ineligible || isVoting || report?.userVote === 'dispute'}
          leftIcon={ThumbsDown}
          onClick={() => onVote('dispute')}
          aria-pressed={report?.userVote === 'dispute'}
        >
          Dispute ({report?.disputeCount ?? 0})
        </Button>
      </div>

      {helperReason && <p className="text-xs text-slate-500">{helperReason}</p>}
    </div>
  );
}
