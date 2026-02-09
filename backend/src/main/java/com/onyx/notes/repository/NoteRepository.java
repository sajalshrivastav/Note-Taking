package com.onyx.notes.repository;

import com.onyx.notes.model.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface NoteRepository extends JpaRepository<Note, Long> {
    // We can define custom queries here if needed
    List<Note> findByNotebookId(String notebookId);
    List<Note> findByTag(String tag);
}
