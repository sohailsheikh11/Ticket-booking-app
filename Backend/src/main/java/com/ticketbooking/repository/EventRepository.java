package com.ticketbooking.repository;

import com.ticketbooking.model.Event;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;


import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {

    List<Event> findByEventDateAfter(LocalDateTime date);

    @Query("SELECT e FROM Event e WHERE e.availableSeats >= :seats AND e.eventDate > :now")
    List<Event> findAvailableEvents(@Param("seats") Integer seats, @Param("now") LocalDateTime now);

    List<Event> findByCity(String city);

    Page<Event> findAll(Pageable pageable);
}
