import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { instructorEnrollmentKeys } from "../../enrollments/api/instructor-enrollment.queries";
import type { LecturerAttemptDetail } from "../types/quiz.types";
import { getQuiz, getQuizAttempt, updateQuizAttemptFeedback } from "./quiz.api";

export const quizQueryOptions = (courseId: string, blockId: string) =>
	queryOptions({
		queryKey: ["quiz", courseId, blockId],
		queryFn: () => getQuiz(courseId, blockId),
		enabled: Boolean(courseId) && Boolean(blockId),
	});

export function useQuizQuery(courseId: string, blockId: string) {
	return quizQueryOptions(courseId, blockId);
}

export const quizAttemptQueryKey = (
	courseId: string,
	blockId: string,
	attemptId: string,
) => ["quiz", courseId, blockId, "attempt", attemptId] as const;

export const quizAttemptQueryOptions = (
	courseId: string,
	blockId: string,
	attemptId: string,
) =>
	queryOptions({
		queryKey: quizAttemptQueryKey(courseId, blockId, attemptId),
		queryFn: ({ signal }: { signal: AbortSignal }) =>
			getQuizAttempt(courseId, blockId, attemptId, signal),
		enabled: Boolean(courseId) && Boolean(blockId) && Boolean(attemptId),
	});

export function useSaveAttemptFeedback(
	courseId: string,
	blockId: string,
	attemptId: string,
) {
	const queryClient = useQueryClient();

	return useMutation<LecturerAttemptDetail, Error, string>({
		mutationFn: (feedback: string) =>
			updateQuizAttemptFeedback(courseId, blockId, attemptId, feedback),
		onSuccess: async (attempt: LecturerAttemptDetail) => {
			queryClient.setQueryData(
				quizAttemptQueryKey(courseId, blockId, attemptId),
				attempt,
			);
			await queryClient.invalidateQueries({
				queryKey: instructorEnrollmentKeys.studentProgress(
					courseId,
					attempt.enrollmentId,
				),
			});
		},
	});
}
