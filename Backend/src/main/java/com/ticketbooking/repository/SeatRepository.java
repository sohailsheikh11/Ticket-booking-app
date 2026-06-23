package com.ticketbooking.repository;

import com.ticketbooking.model.Event;
import com.ticketbooking.model.Seat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SeatRepository extends JpaRepository<Seat, Long> {

    List<Seat> findByEvent(Event event);

    List<Seat> findByEventId(Long id);




}
