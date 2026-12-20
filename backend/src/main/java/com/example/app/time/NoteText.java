package com.example.app.time;

/** The note as the database stores it: trimmed, runs of spaces collapsed to one, never blank. */
public final class NoteText {

  private NoteText() {}

  /** The tidied note, or null for no note or a blank one. */
  public static String tidy(String note) {
    if (note == null) return null;
    String tidy = note.replaceAll(" {2,}", " ").strip();
    return tidy.isEmpty() ? null : tidy;
  }
}
