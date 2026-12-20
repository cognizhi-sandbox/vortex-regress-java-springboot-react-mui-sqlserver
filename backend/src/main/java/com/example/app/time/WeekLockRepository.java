package com.example.app.time;

import java.time.LocalDate;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WeekLockRepository extends JpaRepository<WeekLock, LocalDate> {}
