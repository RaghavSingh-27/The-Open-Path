import { Report } from '../models/Report.js';
import { Vote } from '../models/Vote.js';
import * as reportService from './reportService.js';
import { ApiError } from '../utils/ApiError.js';

export async function castVote(userId, reportId, voteType) {
  const report = await Report.findById(reportId);
  if (!report) {
    throw new ApiError(404, 'REPORT_NOT_FOUND', 'Barrier report could not be found.');
  }

  if (String(report.reporter) === String(userId)) {
    throw new ApiError(403, 'SELF_VOTE_FORBIDDEN', 'You cannot vote on your own report.');
  }

  if (report.status === 'resolved' || report.status === 'rejected') {
    throw new ApiError(
      400,
      'VOTING_CLOSED',
      `Voting is closed because this report is already ${report.status}.`
    );
  }

  const existingVote = await Vote.findOne({ report: reportId, user: userId });

  let incUpdate;
  if (existingVote) {
    if (existingVote.type === voteType) {
      throw new ApiError(
        409,
        'DUPLICATE_VOTE',
        `You have already ${voteType}ed this report.`
      );
    }

    // Switch vote from confirm <-> dispute atomically
    existingVote.type = voteType;
    await existingVote.save();

    incUpdate =
      voteType === 'confirm'
        ? { confirmCount: 1, disputeCount: -1 }
        : { confirmCount: -1, disputeCount: 1 };
  } else {
    // Unique { report, user } index enforces one-vote-per-user under concurrency
    await Vote.create({
      report: reportId,
      user: userId,
      type: voteType,
    });

    incUpdate =
      voteType === 'confirm' ? { confirmCount: 1 } : { disputeCount: 1 };
  }

  const updatedReport = await Report.findByIdAndUpdate(
    reportId,
    { $inc: incUpdate },
    { new: true }
  );

  await reportService.evaluateThreshold(updatedReport);
  return reportService.getReportById(reportId, userId);
}
