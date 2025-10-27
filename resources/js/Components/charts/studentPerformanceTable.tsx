import React, { useState } from 'react';
import StudentAnswersModal from '@/Components/charts/studentAnswerModal'; 

interface StudentPerformanceData {
    id: number;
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
    detailed_answers: any[]; 
}

interface StudentPerformanceTableProps {
  students: StudentPerformanceData[];
}

const StudentPerformanceTable: React.FC<StudentPerformanceTableProps> = ({ students }) => {
  const [selectedStudent, setSelectedStudent] = useState<StudentPerformanceData | null>(null);

  const handleRowClick = (student: StudentPerformanceData) => {
    setSelectedStudent(student);
  };

  const handleCloseModal = () => {
    setSelectedStudent(null);
  };

  return (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 overflow-x-auto">
      <h2 className="text-2xl font-semibold tracking-tight mb-4 text-foreground dark:text-foreground-dark">
        Desempenho por Aluno
      </h2>
      {students.length > 0 ? (
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-table-head-light dark:bg-table-head-dark">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Rank</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Nome</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Nota</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Corretas</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Incorretas</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Em Branco</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {students.map((student, index) => (
              <tr
                key={student.id}
                className={`
                  ${index % 2 === 0 ? 'bg-table-row-light-even dark:bg-table-row-dark-even' : 'bg-table-row-light-odd dark:bg-table-row-dark-odd'}
                  hover:bg-main_hover hover:bg-opacity-10 dark:hover:bg-main_hover dark:hover:bg-opacity-20 cursor-pointer
                `}
                onClick={() => handleRowClick(student)}
              >
                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-foreground dark:text-foreground-dark">{student.rank}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm font-semibold text-main dark:text-blue-300">{student.student_name}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-foreground dark:text-foreground-dark">{student.score}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-success">{student.correct}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-error">{student.incorrect}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{student.blank}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-gray-500">Nenhum resultado de aluno para exibir.</p>
      )}

      <StudentAnswersModal student={selectedStudent} onClose={handleCloseModal} />
    </div>
  );
};

export default StudentPerformanceTable;