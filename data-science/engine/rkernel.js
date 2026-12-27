/* rkernel.js: the R side of the notebooks: runs cells, prints what R would print, turns plots into SVG and answers the checks of the goals. */
window.DS_RKERNEL = String.raw`
dir.create('/home/web_user/data', showWarnings = FALSE, recursive = TRUE); setwd('/home/web_user'); options(width = 74, warn = 1, digits = 5, useFancyQuotes = FALSE)
.ds_rooms <- new.env()
.ds_q <- function(s) { s <- enc2utf8(paste(as.character(s), collapse = '\n')); s <- gsub('\\', '\\\\', s, fixed = TRUE); s <- gsub('"', '\\"', s, fixed = TRUE); s <- gsub('\n', '\\n', s, fixed = TRUE); s <- gsub('\t', '\\t', s, fixed = TRUE); s <- gsub('\r', '', s, fixed = TRUE); s <- gsub('[\001-\010\013\014\016-\037]', '', s); paste0('"', s, '"') }
.ds_cell <- function(room, code) {
  out <- character(0); ok <- TRUE; txt <- character(0); warned <- character(0)
  f <- tempfile(fileext = '.svg'); svg(f, width = 6.6, height = 4, bg = '#f7ecd5'); dv <- dev.cur(); par(mar = c(4.2, 4.2, 2.4, 1), col.axis = '#3a2f25', fg = '#6b5a47', col.lab = '#3a2f25', col.main = '#3a2f25', las = 1, bty = 'l')
  err <- NULL
  txt <- capture.output(tryCatch(withCallingHandlers({
    ex <- parse(text = code)
    for (e in ex) { v <- withVisible(eval(e, room)); if (v$visible) { if (isS4(v$value)) methods::show(v$value) else print(v$value) } }
  }, warning = function(w) { warned <<- c(warned, paste('Warning:', conditionMessage(w))); invokeRestart('muffleWarning') }, message = function(m) { warned <<- c(warned, sub('\n$', '', conditionMessage(m))); invokeRestart('muffleMessage') }),
  error = function(e) { cl <- conditionCall(e); err <<- if (inherits(e, 'simpleError') && is.null(cl)) paste('Error:', conditionMessage(e)) else paste0('Error', if (!is.null(cl) && !grepl('^(eval|parse|withVisible)\\(', deparse(cl)[1])) paste0(' in ', substr(deparse(cl)[1], 1, 60)) else '', ': ', conditionMessage(e)) }))
  if (dv %in% dev.list()) dev.off(dv)
  if (length(txt)) out <- c(out, paste0('{"k":"text","v":', .ds_q(txt), '}'))
  if (length(warned)) out <- c(out, paste0('{"k":"warn","v":', .ds_q(warned), '}'))
  if (file.exists(f)) { s <- readLines(f, warn = FALSE); if (length(s) > 8) out <- c(out, paste0('{"k":"svg","v":', .ds_q(s), '}')); unlink(f) }
  if (!is.null(err)) { ok <- FALSE; out <- c(out, paste0('{"k":"err","v":', .ds_q(err), ',"lines":[],"full":""}')) }
  list(ok = ok, out = out, text = txt)
}
.ds_run <- function(nb, code, idx, checks, setup, fresh) {
  if (fresh || is.null(.ds_rooms[[nb]])) { e <- new.env(parent = globalenv()); .ds_rooms[[nb]] <- list(env = e, src = list(), n = 0, text = ''); if (nchar(setup)) eval(parse(text = setup), e) }
  room <- .ds_rooms[[nb]]; done <- character(0)
  for (k in seq_along(code)) {
    room$n <- room$n + 1; room$src[[as.character(idx[k])]] <- code[k]; r <- .ds_cell(room$env, code[k]); room$text <- paste(room$text, paste(r$text, collapse = '\n'), sep = '\n')
    done <- c(done, paste0('{"i":', idx[k], ',"n":', room$n, ',"ok":', if (r$ok) 'true' else 'false', ',"out":[', paste(r$out, collapse = ','), ']}')); if (!r$ok) break
  }
  .ds_rooms[[nb]] <- room; src <- paste(unlist(room$src), collapse = '\n'); plain <- gsub('#[^\n]*', '', src)
  res <- vapply(checks, function(ch) { if (!nchar(ch)) return('null')
    e <- new.env(parent = room$env); e$src <- src; e$text <- room$text; e$near <- function(a, b, tol = 1e-6) length(a) == length(b) && isTRUE(all(abs(as.numeric(a) - as.numeric(b)) <= tol)); e$used <- function(...) all(vapply(c(...), function(w) grepl(w, plain, fixed = TRUE), TRUE)); e$need <- function(ok, msg) if (!isTRUE(ok)) stop(msg, call. = FALSE)
    m <- NULL; v <- NULL; capture.output(tryCatch(suppressWarnings(v <- eval(parse(text = ch), e)), error = function(x) m <<- conditionMessage(x)))
    if (is.null(m) && !identical(v, FALSE)) '{"ok":true}' else paste0('{"ok":false,"msg":', .ds_q(if (is.null(m)) '' else m), '}') }, '')
  paste0('{"cells":[', paste(done, collapse = ','), '],"checks":[', paste(res, collapse = ','), ']}')
}
`;
