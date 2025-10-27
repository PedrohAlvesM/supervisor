import React from 'react'; // React is needed for JSX
import { PageProps } from '@inertiajs/core';
import { usePage } from '@inertiajs/react';
import SideBarMenu from '@/Components/sideBarMenu';
import HeaderLogo from '@/Components/headerLogo';
import KpiCard from '@/Components/charts/kipCard';
import ApprovalPieChart from '@/Components/charts/approvalPieChart';
import QuestionAccuracyChart from '@/Components/charts/questionAccurancyChart';
import ChoiceDistributionChart from '@/Components/charts/choiceDistributionChart';
import StudentPerformanceTable from '@/Components/charts/studentPerformanceTable';
import { QType } from '@/types/test';

interface QuestionChoiceData {
  id: number;
  choice_index: number;
  text: string;
  is_correct: boolean;
}

interface QuestionData {
  id: number;
  type: QType; 
  statement: string;
  choices: QuestionChoiceData[];
}

interface QuestionStatsData {
  question_id: number;
  question_text: string;
  type: QType; 
  accuracy_rate: number;
  choice_distribution: {
      choice_text: string;
      is_correct: boolean;
      selected_count: number;
      choice_index: number;
  }[];
}

interface StudentPerformanceData {
    id: number; // Attempt ID
    student_name: string;
    student_registration?: string | null;
    score: number;
    correct: number;
    incorrect: number;
    blank: number;
    rank: number;
    by_type: {
        [questionType: string]: {
            total: number;
            correct: number;
        };
    };
    detailed_answers: {
        question_id: number;
        question_text: string;
        type: string;
        choices: { 
            text: string;
            is_correct: boolean;
            choice_index: number;
        }[];
        student_answer: string | number | number[] | null;
    }[];
}

interface OverviewData {
    total_attempts: number;
    average: number;
    max: number;
    min: number;
    std_dev: number;
    approval_rate: number;
    approved: number;
    reproved: number;
}

interface CustomPageProps extends PageProps {
  test: {
    id: number;
    title: string;
    questions_stats: QuestionStatsData[];
    questions: QuestionData[];
  };
  overview: OverviewData | null;
  students: StudentPerformanceData[];
  message?: string;
}

export default function TestReportPage() {
    const pageProps = usePage<CustomPageProps>().props;
    const { overview, test, students, message } = pageProps;
    const formattedAverage = overview ? overview.average.toFixed(1) : 'N/A';
    const formattedApprovalRate = overview ? overview.approval_rate.toFixed(1) : 'N/A';
    const accuracyData = test.questions_stats?.map((q, index) => ({
      question_id: q.question_id,
      label: `Q${index + 1}`,
      accuracy_rate: q.accuracy_rate,
      question_text: q.question_text,
    })) ?? []; 

    return (
        <div className="w-full min-h-screen bg-background dark:bg-background-dark text-foreground dark:text-foreground-dark">
            <SideBarMenu />
            <HeaderLogo />
            <main className="min-h-[calc(100vh-60px)] md:ml-64 mt-[60px] p-4 md:p-8">
                <h1 className="text-3xl font-semibold tracking-tight mb-6">
                    Relatório da Prova: <span className="text-main dark:text-blue-300">{test.title}</span>
                </h1>

                {message && !overview && (
                    <div className="p-4 mb-6 text-center bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 rounded-lg shadow">
                        {message}
                    </div>
                )}

                {/* overview */}
                {overview && (
                    <section className="mb-8">
                        <h2 className="text-2xl font-semibold tracking-tight mb-4 border-b pb-2 dark:border-gray-700">
                            Visão Geral
                        </h2>
                        <div className="flex flex-col gap-4">
                            {/* KPIs */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                <KpiCard label="Alunos" value={overview.total_attempts} />
                                <KpiCard label="Média" value={formattedAverage} />
                                <KpiCard label="Aprovação" value={formattedApprovalRate} unit="%" />
                                <KpiCard label="Maior Nota" value={overview.max} />
                                <KpiCard label="Menor Nota" value={overview.min} />
                            </div>
                            {/* pizza chart */}
                            <div className="w-full sm:w-2/3 md:w-1/2 lg:w-1/3 mx-auto">
                                <ApprovalPieChart approved={overview.approved} reproved={overview.reproved} />
                            </div>
                        </div>
                    </section>
                )}

                {/* question analysis */}
                {test.questions_stats && test.questions_stats.length > 0 && (
                     <section className="mb-8">
                         <h2 className="text-2xl font-semibold tracking-tight mb-4 border-b pb-2 dark:border-gray-700">
                             Análise por Questão
                         </h2>
                         <div className="mb-6">
                             <QuestionAccuracyChart data={accuracyData} />
                         </div>
                         {/* detailed view */}
                         <div className="space-y-6">
                             {test.questions_stats.map((questionStat, index) => (
                                 <div key={questionStat.question_id} className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
                                     <div className="mb-4 pb-2 border-b dark:border-gray-600">
                                         <h3 className="text-lg font-semibold text-foreground dark:text-foreground-dark">
                                             {index + 1}. {questionStat.question_text}
                                         </h3>
                                         <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                                             Tipo: {questionStat.type.replace('_', ' ')} | Taxa de Acerto: {questionStat.accuracy_rate.toFixed(1)}%
                                         </p>
                                     </div>
                                     {(questionStat.type === 'multiple' || questionStat.type === 'multiple_answer') && questionStat.choice_distribution && questionStat.choice_distribution.length > 0 && (
                                         <div className="mt-4">
                                             <ChoiceDistributionChart
                                                 data={questionStat.choice_distribution}
                                             />
                                         </div>
                                     )}
                                 </div>
                             ))}
                         </div>
                    </section>
                )}

                {/* student perfomance */}
                {students && students.length > 0 && (
                    <section>
                        <StudentPerformanceTable students={students} />
                    </section>
                )}

            </main>
        </div>
    );
}