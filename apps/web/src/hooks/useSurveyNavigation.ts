import { useParams, useRouter } from 'next/navigation';

import { SurveyResult } from '@/schemas/survey';

import { useMe } from './useMe';
import { useSurveyProducts } from './useSurveyProducts';

export const useSurveyNavigation = () => {
  const router = useRouter();
  const params = useParams();
  const currentSurveyId = BigInt(params.id as string);
  const surveyType = params.type as string;

  const { data: userInfo } = useMe();
  const { userType } = userInfo?.result || {};

  const { data: surveysData } = useSurveyProducts({ type: userType });
  const surveys = (surveysData?.result as SurveyResult[]) || [];

  // 설문함 목록과 같은 순서로 이동하도록 API 응답 순서를 그대로 쓴다.
  // (순서는 백엔드가 데이터 ID(originalId) 기준으로 정한다. 여기서 dataId로
  // 다시 정렬하면 목록 순서와 이전/다음 이동 순서가 어긋난다.)
  const sortedSurveys = surveys;

  // 현재 설문의 인덱스 찾기 (정렬된 배열에서 responseId로 비교)
  const currentIndex = sortedSurveys.findIndex((survey) => {
    const surveyId =
      typeof survey.dataId === 'bigint' ? Number(survey.dataId) : survey.dataId;
    const currentId = Number(currentSurveyId);
    return surveyId === currentId;
  });

  // 디버깅을 위한 로그 (클라이언트 사이드에서만)
  if (typeof window !== 'undefined') {
    console.log('Survey Navigation Debug:', {
      currentSurveyId: currentSurveyId.toString() ?? '',
      surveyType,
      totalSurveys: surveys.length,
      sortedSurveyIds: sortedSurveys.map((s) => {
        if (typeof s.dataId === 'bigint') {
          return Number(s.dataId).toString();
        }
        return String(s.dataId);
      }),
      currentIndex,
      currentSurvey: sortedSurveys[currentIndex]?.name || 'Not found',
    });
  }

  // 이전 설문 정보
  const previousSurvey =
    currentIndex > 0 ? sortedSurveys[currentIndex - 1] : null;
  const canGoPrevious = previousSurvey !== null;

  // 다음 설문 정보
  const nextSurvey =
    currentIndex < sortedSurveys.length - 1
      ? sortedSurveys[currentIndex + 1]
      : null;
  const canGoNext = nextSurvey !== null;

  // 이전 설문으로 이동 (responseId 사용)
  const goToPrevious = () => {
    if (canGoPrevious && previousSurvey) {
      const previousId =
        typeof previousSurvey.dataId === 'bigint'
          ? Number(previousSurvey.dataId).toString()
          : String(previousSurvey.dataId);
      router.push(`/survey/${surveyType}/${previousId}`);
    }
  };

  // 다음 설문으로 이동 (responseId 사용)
  const goToNext = () => {
    if (canGoNext && nextSurvey) {
      const nextId =
        typeof nextSurvey.dataId === 'bigint'
          ? Number(nextSurvey.dataId).toString()
          : String(nextSurvey.dataId);
      router.push(`/survey/${surveyType}/${nextId}`);
    }
  };

  // 설문 목록으로 돌아가기
  const goBackToList = () => {
    router.push(`/inbox/${surveyType.toLowerCase()}`);
  };

  return {
    currentSurveyId,
    currentIndex,
    totalSurveys: sortedSurveys.length,
    canGoPrevious,
    canGoNext,
    previousSurvey,
    nextSurvey,
    goToPrevious,
    goToNext,
    goBackToList,
    sortedSurveys, // 정렬된 설문 목록도 반환
  };
};
