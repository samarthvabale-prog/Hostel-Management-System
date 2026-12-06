
package com.hostel.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.hostel.entity.Student;

@Repository
public interface StudentRepository
        extends JpaRepository<Student, Long> {
}
