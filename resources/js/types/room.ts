export interface Room {
    id: string;
    status: boolean;
    students: Map<string, Student>;
    instructor: Instructor;
}

export interface Student {
    id: string;
    fullName: string;
    studentId: string;
}

export interface Instructor {
    id: string;
    fullName: string;
}